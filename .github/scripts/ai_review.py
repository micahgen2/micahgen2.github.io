#!/usr/bin/env python3
"""AI code review bot for pull requests.

Runs in GitHub Actions on pull_request events. Fetches the PR diff via the
GitHub API, sends it to Gemini (free tier), and posts the review as a PR
comment, replacing any previous review comment from this bot.

Env:
  GITHUB_TOKEN   - provided by Actions, used for the GitHub API
  GEMINI_API_KEY - repo secret, from Google AI Studio (free tier)
  GEMINI_MODEL   - optional repo variable, default gemini-2.5-flash
  GITHUB_EVENT_PATH, GITHUB_REPOSITORY - provided by Actions

Stdlib only, no dependencies.
"""
import json
import os
import sys
import urllib.error
import urllib.request

MARKER = "<!-- ai-review-bot -->"
MAX_DIFF_CHARS = 15000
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


def gh_text(method, url, token):
    req = urllib.request.Request(url, method=method)
    req.add_header("Authorization", f"Bearer {token}")
    req.add_header("Accept", "application/vnd.github.diff")
    req.add_header("User-Agent", "ai-review-bot")
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            return resp.read().decode(errors="replace")
    except urllib.error.HTTPError as e:
        raw = e.read().decode(errors="replace")
        raise RuntimeError(f"GitHub API {method} {url} -> {e.code}: {raw[:500]}")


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


def gemini_review(diff, api_key):
    prompt = (
        "You are a code reviewer for a personal static website "
        "(HTML, CSS, vanilla JavaScript, no build step, hosted on GitHub Pages). "
        "Review the pull request diff below. Be specific and concise.\n\n"
        "Look for, in this order:\n"
        "1. Real bugs — broken JS, wrong selectors/IDs, syntax errors, logic that will not run as intended.\n"
        "2. Security — XSS via innerHTML with untrusted data, unsafe URLs, leaking secrets.\n"
        "3. Broken links, missing files, or references to things that do not exist in the repo.\n"
        "4. Accessibility and UX regressions.\n"
        "5. Performance issues (huge assets, needless network calls).\n\n"
        "Do NOT nitpick code style, formatting, or naming unless it causes a real problem. "
        "Do NOT invent files, functions, or behaviour that are not in the diff. "
        "If there is nothing wrong, say so briefly and approve the change in spirit.\n\n"
        "Format your reply in markdown, starting with a one-line verdict "
        "(e.g. 'Looks good', 'A few issues to fix', or 'Needs changes'), "
        "then bullet points grouped under the headings above, each with the file "
        "and line it refers to when you know it. Keep it under 400 words.\n\n"
        "Diff:\n```diff\n" + diff + "\n```"
    )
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
        diff = gh_text(
            "GET", f"https://api.github.com/repos/{repo}/pulls/{pr_number}", token
        )
    except Exception as e:
        print(f"could not fetch diff: {e}", file=sys.stderr)
        return 0
    if not diff.strip():
        print("empty diff, skipping")
        return 0

    truncated = len(diff) > MAX_DIFF_CHARS
    if truncated:
        diff = diff[:MAX_DIFF_CHARS]

    try:
        review = gemini_review(diff, api_key)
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
    if truncated:
        note += f"\n> _Note: the diff was over {MAX_DIFF_CHARS} characters, so only the first part was reviewed._"
    post_comment(
        repo, pr_number, token, MARKER + "\n## 🤖 AI code review\n\n" + review + note
    )
    print("posted AI review comment")
    return 0


if __name__ == "__main__":
    sys.exit(main())
