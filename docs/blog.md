# how to post on the blog uwu

the blog is just static html, no database, no admin panel, nothing to break. hehe >w<

## writing a new post

1. copy `blog/hello-world.html` to `blog/your-post-slug.html` (lowercase, dashes, no spaces)
2. edit the `<title>`, meta description, og tags, date, `<h1>`, and the post body in `<main>`
3. add a card for it at the top of the posts list in `blog.html` (newest first)
4. add the post url to `sitemap.xml`
5. add an `<item>` for the post at the top of `feed.xml` (title, link, guid, pubDate, description), newest first, so rss subscribers get it
6. add the post to the search index list in `search.html` (`window.MICAH_SEARCH_INDEX`) so site search finds it, and give its card in `blog.html` the `post-card` class plus a `data-search` keyword list so the blog filter finds it too
7. push / open a pr, merge, cloudflare pages deploys it. done owo

## handy bits already styled

- `<h2>` / `<h3>` for section headings
- `<code>inline code</code>` and `<pre><code>code blocks</code></pre>`
- `<blockquote>` for quotes
- `<hr>` for a dashed divider
- links just work, they're pink already :3

that's it. no build step, no dependencies, the files are the blog.
