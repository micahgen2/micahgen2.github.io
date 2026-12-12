#!/usr/bin/env python3
"""AI code review bot for pull requests.

Runs in GitHub Actions on pull_request events. Fetches the PR's changed
files via the GitHub API, sends their patches to Gemini (free tier), and
posts the review as a PR comment, replacing any previous review comment
from this bot.

The diff is chunked PER FILE and the full changed-file list is always
included in the prompt. A file whose patch is truncated or omitted for
size is labelled as such, in the prompt and in the posted footer, so the
model never mistakes a cut-off diff for a truncated or missing file.
(That exact hallucination happened on PRs #17 and #21 when this script
blindly cut the raw diff at 15,000 characters.)

Env:
  GITHUB_TOKEN   - provided by Actions, used for the GitHub API
  GEMINI_API_KEY - repo secret, from Google AI Studio (free tier)
  GEMINI_MODEL   - optional repo variable, default gemini-3.5-flash-lite
  GITHUB_EVENT_PATH, GITHUB_REPOSITORY - provided by Actions

Stdlib only, no dependencies.
"""
import json
import os
import sys
import urllib.error
import urllib.request

MARKER = "<!-- ai-review-bot -->"
# Total patch characters sent to the model, across all files. Gemini Flash
# models have a large context window, so this can be far above the old
# 15,000-char raw-diff cut that caused truncated/missing-file hallucinations.
MAX_TOTAL_DIFF_CHARS = 120000
# Per-file patch cap. A single huge file is truncated at a line boundary
# (and clearly labelled) instead of eating the whole budget.
MAX_FILE_DIFF_CHARS = 40000
MODEL = os.environ.get("GEMINI_MODEL") or "gemini-3.5-flash-lite"


def gh_request(method, url, token, data=None, accept="application/vnd.github+json"):
    req = urllib.request.Request(url, method=method)
    req.add_header("Authorization", f"Bearer {token}")
    req.add_header("Accept", accept)
    req.add_header("User-Agent", "ai-review-bot")
    if data is not None:
        req.add_header("Content-Type", "application/json")
        body = json.dumps(data).encode()
    else:
        body = None
    try:
        with urllib.request.urlopen(req, data=body, timeout=60) as resp:
            raw = resp.read()
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e:
        raw = e.read().decode(errors="replace")
        raise RuntimeError(f"GitHub API {method} {url} -> {e.code}: {raw[:500]}")


def fetch_pr_files(repo, pr_number, token):
    """All changed files in the PR: name, status, +/-, and patch if present.

    The GitHub API omits `patch` for binary files and very large diffs;
    those files still appear in the list, just without patch text.
    """
    files = []
    page = 1
    while True:
        batch = gh_request(
            "GET",
            f"https://api.github.com/repos/{repo}/pulls/{pr_number}/files"
            f"?per_page=100&page={page}",
            token,
        )
        if not batch:
            break
        files.extend(batch)
        if len(batch) < 100:
            break
        page += 1
    return files


def truncate_at_line(text, limit):
    """Cut text to at most `limit` chars, at a line boundary if possible.

    Returns (text, was_truncated). Never cuts mid-line when a newline is
    available in the kept portion, so the model never sees a tag or line
    sliced in half at the cutoff.
    """
    if len(text) <= limit:
        return text, False
    cut = text[:limit]
    newline = cut.rfind("\n")
    if newline > 0:
        cut = cut[:newline]
    return cut, True


def plan_review(files, max_total=MAX_TOTAL_DIFF_CHARS, max_file=MAX_FILE_DIFF_CHARS):
    """Decide what patch text to send for each changed file.

    Returns a list of dicts, one per file, with keys:
      filename, status, additions, deletions,
      state: "full" | "truncated" | "omitted" | "no-patch"
      patch: the patch text to include ("" unless full/truncated)
    Every file is accounted for, even ones whose patch is not sent.
    """
    plan = []
    budget = max_total
    for f in files:
        entry = {
            "filename": f.get("filename", "?"),
            "status": f.get("status", "modified"),
            "additions": f.get("additions", 0),
            "deletions": f.get("deletions", 0),
            "state": "no-patch",
            "patch": "",
        }
        patch = f.get("patch")
        if patch:
            if budget <= 0:
                entry["state"] = "omitted"
            else:
                allowed = min(max_file, budget)
                text, was_truncated = truncate_at_line(patch, allowed)
                entry["patch"] = text
                entry["state"] = "truncated" if was_truncated else "full"
                budget -= len(text)
        plan.append(entry)
    return plan


def file_list_text(plan):
    lines = []
    for e in plan:
        lines.append(
            f"- {e['filename']} ({e['status']}, "
            f"+{e['additions']}/-{e['deletions']}, patch: {e['state']})"
        )
    return "\n".join(lines)


def build_prompt(plan):
    sections = []
    for e in plan:
        if e["state"] in ("full", "truncated"):
            section = f"### {e['filename']} ({e['status']})\n```diff\n{e['patch']}\n```"
            if e["state"] == "truncated":
                section += (
                    f"\n[diff truncated for {e['filename']} — the rest of this "
                    "file's patch was omitted for size. The file itself is NOT "
                    "truncated, incomplete, or unclosed; do not report it as such.]"
                )
            sections.append(section)
        elif e["state"] == "omitted":
            sections.append(
                f"### {e['filename']} ({e['status']})\n"
                f"[diff omitted for {e['filename']} — patch not shown for size. "
                "The file exists in this PR; do not report it as missing, and "
                "do not review code you were not shown.]"
            )
        else:  # no-patch: binary or too large for the API to return a patch
            sections.append(
                f"### {e['filename']} ({e['status']})\n"
                f"[no patch available for {e['filename']} — binary file or diff "
                "too large for the GitHub API. The file exists in this PR; do "
                "not report it as missing.]"
            )

    return (
        "You are a code reviewer for a personal static website "
        "(HTML, CSS, vanilla JavaScript, no build step, hosted on GitHub Pages). "
        "Review the pull request changes below. Be specific and concise.\n\n"
        "Look for, in this order:\n"
        "1. Real bugs — broken JS, wrong selectors/IDs, syntax errors, logic that will not run as intended.\n"
        "2. Security — XSS via innerHTML with untrusted data, unsafe URLs, leaking secrets.\n"
        "3. Broken links, missing files, or references to things that do not exist in the repo.\n"
        "4. Accessibility and UX regressions.\n"
        "5. Performance issues (huge assets, needless network calls).\n\n"
        "CRITICAL — about truncated or omitted diffs:\n"
        "- The changed-file list below is complete and authoritative. Every file "
        "in it exists in this PR, even if its patch is truncated, omitted, or "
        "unavailable.\n"
        "- A patch marked [diff truncated ...], [diff omitted ...], or "
        "[no patch available ...] means YOU were not shown the whole change. "
        "It does NOT mean the file is truncated, incomplete, unclosed, broken, "
        "or missing. Never report truncation, unclosed tags/elements, or "
        "missing files based on a diff cutoff or on a file not appearing in "
        "the patch text.\n"
        "- Only report issues you can actually see in the code shown to you. "
        "If part of a change was not shown, say that part was not reviewed "
        "instead of guessing about it.\n"
        "- A link or reference to a file in the changed-file list is NOT a "
        "broken link, even if you were not shown that file's patch.\n\n"
        "Do NOT nitpick code style, formatting, or naming unless it causes a real problem. "
        "Do NOT invent files, functions, or behaviour that are not in the changes. "
        "If there is nothing wrong, say so briefly and approve the change in spirit.\n\n"
        "Format your reply in markdown, starting with a one-line verdict "
        "(e.g. 'Looks good', 'A few issues to fix', or 'Needs changes'), "
        "then bullet points grouped under the headings above, each with the file "
        "and line it refers to when you know it. Keep it under 400 words.\n\n"
        "Changed files in this PR (complete list):\n"
        + file_list_text(plan)
        + "\n\nPatches:\n\n"
        + "\n\n".join(sections)
    )


def coverage_note(plan):
    """Footer lines stating exactly what was and was not reviewed."""
    def names(state):
        return [e["filename"] for e in plan if e["state"] == state]

    parts = []
    full = names("full")
    if full:
        parts.append("Fully reviewed: " + ", ".join(f"`{n}`" for n in full) + ".")
    truncated = names("truncated")
    if truncated:
        parts.append(
            "Patch truncated for size (file itself is complete, only part "
            "reviewed): " + ", ".join(f"`{n}`" for n in truncated) + "."
        )
    omitted = names("omitted")
    if omitted:
        parts.append(
            "Not reviewed (patch omitted for size): "
            + ", ".join(f"`{n}`" for n in omitted) + "."
        )
    no_patch = names("no-patch")
    if no_patch:
        parts.append(
            "Not reviewed (no patch from GitHub API — binary or very large): "
            + ", ".join(f"`{n}`" for n in no_patch) + "."
        )
    return " ".join(parts)


def post_comment(repo, pr_number, token, body):
    # Delete previous bot comments first, so each push replaces the last review.
    comments = gh_request(
        "GET",
        f"https://api.github.com/repos/{repo}/issues/{pr_number}/comments?per_page=100",
        token,
    )
    for c in comments:
        if MARKER in (c.get("body") or ""):
            try:
                gh_request(
                    "DELETE",
                    f"https://api.github.com/repos/{repo}/issues/comments/{c['id']}",
                    token,
                )
            except Exception as e:
                print(f"warning: could not delete old comment {c['id']}: {e}", file=sys.stderr)
    gh_request(
        "POST",
        f"https://api.github.com/repos/{repo}/issues/{pr_number}/comments",
        token,
        {"body": body},
    )


def gemini_review(prompt, api_key):
    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        f"{MODEL}:generateContent?key={api_key}"
    )
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.2, "maxOutputTokens": 2048},
    }
    req = urllib.request.Request(url, method="POST")
    req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(
            req, data=json.dumps(payload).encode(), timeout=120
        ) as resp:
            result = json.loads(resp.read())
    except urllib.error.HTTPError as e:
        raw = e.read().decode(errors="replace")
        raise RuntimeError(f"Gemini API -> {e.code}: {raw[:500]}")
    try:
        return result["candidates"][0]["content"]["parts"][0]["text"].strip()
    except (KeyError, IndexError, TypeError):
        raise RuntimeError(f"Gemini API returned an unexpected shape: {json.dumps(result)[:500]}")


def main():
    token = os.environ.get("GITHUB_TOKEN")
    repo = os.environ.get("GITHUB_REPOSITORY")
    event_path = os.environ.get("GITHUB_EVENT_PATH")
    if not token or not repo or not event_path:
        print("missing GITHUB_TOKEN / GITHUB_REPOSITORY / GITHUB_EVENT_PATH", file=sys.stderr)
        return 0
    with open(event_path) as f:
        event = json.load(f)
    pr = event.get("pull_request") or {}
    pr_number = pr.get("number") or event.get("number")
    if not pr_number:
        print("no pull request number in event, skipping", file=sys.stderr)
        return 0

    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        post_comment(
            repo,
            pr_number,
            token,
            MARKER
            + "\n## 🤖 AI code review — not configured\n\n"
            "This repo has the AI review action, but no `GEMINI_API_KEY` secret is set, "
            "so I could not review this PR.\n\n"
            "To turn it on, add a repo secret named `GEMINI_API_KEY` with a free key from "
            "[Google AI Studio](https://aistudio.google.com/apikey). "
            "Steps are in `.github/AI_REVIEW_SETUP.md` in this repo.",
        )
        print("GEMINI_API_KEY missing, posted setup comment")
        return 0

    try:
        files = fetch_pr_files(repo, pr_number, token)
    except Exception as e:
        print(f"could not fetch PR files: {e}", file=sys.stderr)
        return 0
    if not files:
        print("no changed files, skipping")
        return 0

    plan = plan_review(files)
    prompt = build_prompt(plan)

    try:
        review = gemini_review(prompt, api_key)
    except Exception as e:
        post_comment(
            repo,
            pr_number,
            token,
            MARKER
            + "\n## 🤖 AI code review — failed\n\n"
            f"The review failed: `{e}`\n\n"
            "Check the Actions run log for details. If it says the model was not found, "
            "set the `GEMINI_MODEL` repo variable to the current free Flash model "
            "(see `.github/AI_REVIEW_SETUP.md`).",
        )
        print(f"gemini review failed: {e}", file=sys.stderr)
        return 0

    note = (
        "\n\n> _Reviewed with Gemini "
        f"(`{MODEL}`) by the AI code review action. Best-effort only — "
        "a human should still look at the change._"
    )
    coverage = coverage_note(plan)
    if coverage:
        note += f"\n> _{coverage}_"
    post_comment(
        repo, pr_number, token, MARKER + "\n## 🤖 AI code review\n\n" + review + note
    )
    print("posted AI review comment")
    return 0


if __name__ == "__main__":
    sys.exit(main())
