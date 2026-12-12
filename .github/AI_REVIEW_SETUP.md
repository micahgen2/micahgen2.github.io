# AI code review setup

This repo has a GitHub Action (`.github/workflows/ai-review.yml`) that
reviews every pull request with Gemini and posts the review as a PR comment.

## 1. Get a Gemini API key (free)

1. Go to [Google AI Studio](https://aistudio.google.com/apikey) and sign in
   with a Google account.
2. Click **Create API key**. No credit card needed for the free tier.
3. Copy the key (starts with `AIza`). You will not see it again.

Model used by default: `gemini-3.5-flash-lite`. Google retired
`gemini-2.5-flash` for new users on Dec 1, 2026 — it now returns a 404
telling you to use `gemini-3.5-flash-lite` instead, which is what the bot
uses now. If reviews start failing with a 404 / model-not-found error
again, set a repository variable named `GEMINI_MODEL` to the current free
Flash model in Settings → Secrets and variables → Actions → Variables.
No code change needed.

## 2. Add it as a repo secret

1. On GitHub, go to this repo → **Settings** → **Secrets and variables** →
   **Actions** → **New repository secret**.
2. Name: `GEMINI_API_KEY`
3. Value: paste the key from step 1.
4. Click **Add secret**.

Never put the key in a file, a commit, or a PR comment.

## 3. Test it

Open a pull request (or push a new commit to an open one). The action runs
automatically and posts a comment starting with
`🤖 AI code review`. If the secret is missing, it posts a comment saying so
instead of failing.

## What it reviews

The PR's changed files, chunked per file: the full changed-file list is
always sent, plus up to ~120,000 characters of patches in total (at most
~40,000 per file). A patch that is truncated or omitted for size is
labelled as such in the prompt and in the review footer, so the model
does not mistake a cut-off diff for a truncated or missing file. It looks
for bugs, security issues (for example XSS / unsafe `innerHTML`), broken
links, accessibility problems, and performance issues in this static
HTML/CSS/JS site. It is a best-effort review, not a replacement for a
human looking at the change.
