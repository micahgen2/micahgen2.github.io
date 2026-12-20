# micahgen2.com uwu

go check out my [website](https://micahgen2.com) :3

this repo is the whole site. pink, static, no build step, no framework,
no database. just html, css, a little javascript, and a couple of
cloudflare pages functions doing the dynamic bits. hehe >w<

## what's here

- `index.html` — the homepage
- `now.html` — what i'm up to lately
- `blog.html` + `blog/` — the blog, plain html posts
- `feed.xml` — rss feed for the blog
- `guestbook.html` — sign it by opening a github issue, entries are
  fetched from open issues on this repo
- `search.html` — site search over a static index, press `/` to focus it
- `tos.html` — terms of service
- `404.html` — you took a wrong turn owo
- `assets/css/` — `style.css` is the main look, `features.css` is the
  newer stuff (dark-pink theme, search, reading aids)
- `assets/js/` — `features.js` powers the theme toggle, search, blog
  filter, and post reading aids
- `functions/` — cloudflare pages functions:
  - `functions/api/now-playing.js` — spotify now-playing card on the
    homepage (setup notes in [`docs/spotify-now-playing.md`](docs/spotify-now-playing.md))
  - `functions/_middleware.js` — curl easter egg, try
    `curl https://micahgen2.com`
- `manifest.webmanifest`, `sitemap.xml`, `robots.txt`, `favicon.svg`,
  `og-image.png` — the usual site plumbing
- `docs/` — notes for future me

## features

- dark-pink theme toggle on every page, remembers your choice and
  respects your system preference on first visit
- site search at [/search](https://micahgen2.com/search) with shareable
  `?q=` links
- blog filter, reading progress bar, reading time, copy-link button
- spotify now-playing card (says "nothing's playing rn" when idle)
- guestbook backed by github issues, no backend to maintain
- rss feed, sitemap, web app manifest, print styles
- curl the homepage and get ascii art instead of html

## running it locally

it's static, so any file server works:

```bash
git clone https://github.com/micahgen2/micahgen2.github.io.git
cd micahgen2.github.io
python3 -m http.server 8000
```

then open <http://localhost:8000>. note the pages functions
(now-playing, curl easter egg) only run on cloudflare, so locally the
spotify card just stays quiet.

## adding a blog post

short version: copy a post in `blog/`, add a card in `blog.html`, an
item in `feed.xml`, a url in `sitemap.xml`, and an entry in the search
index in `search.html`. full steps in [`docs/blog.md`](docs/blog.md).

## deployment

cloudflare pages, connected to this repo. pushes to `main` deploy
automatically, no build command, the files in the repo are the site.

changes go through a branch and a pull request into `main`, reviewed
before merging. no direct pushes to main, that's the rule uwu

## license

[MIT](LICENSE)
