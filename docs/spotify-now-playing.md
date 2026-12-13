# Spotify "now playing" widget — setup

The homepage widget shows what Micah is currently playing on Spotify. The
site itself is static (Cloudflare Pages), so a tiny Pages Function at
`functions/api/now-playing.js` talks to Spotify server-side and the browser
only ever sees song title/artist/album art. **No Spotify secret is in the
repo or the frontend, and none should ever be pasted into chat.**

Until the env vars below are set, `/api/now-playing` returns
`{"isPlaying":false,"configured":false}` and the widget stays hidden, so
the live site looks normal before setup.

## One-time setup (after merging the PR)

### 1. Create a Spotify app

1. Go to <https://developer.spotify.com/dashboard> and log in.
2. **Create app** — name it something like `micahgen2 now playing`.
3. Add this exact redirect URI:

   ```text
   http://127.0.0.1:8888/callback
   ```

4. Copy the **Client ID** and **Client Secret** from the app settings.
   Keep them in your password manager / terminal only.
5. If the app is in **development mode** (new apps are), open
   **User Management** in the dashboard and add your own Spotify account
   (name + the email on your Spotify account). Without this, Spotify may
   refuse playback data for accounts that are not listed. Personal use like
   this does not need extended-quota approval as long as your own account
   is added.

### 2. Get a refresh token (local helper)

You need Node 18+ on your own computer. Clone/pull the repo, then:

```bash
SPOTIFY_CLIENT_ID=your-client-id \
SPOTIFY_CLIENT_SECRET=your-client-secret \
node tools/get-spotify-refresh-token.mjs
```

Windows PowerShell:

```powershell
$env:SPOTIFY_CLIENT_ID="your-client-id"
$env:SPOTIFY_CLIENT_SECRET="your-client-secret"
node tools/get-spotify-refresh-token.mjs
```

Open the URL it prints, approve access (scopes:
`user-read-currently-playing user-read-playback-state` — read-only playback
state), and the script prints a **refresh token** once in your terminal.
It does not write any secret to a file.

### 3. Add env vars in Cloudflare

1. Cloudflare dashboard → **Workers & Pages** → **micahgen2** →
   **Settings** → **Variables and Secrets**.
2. Under **Production**, add all three as **Secret** (encrypted) type:

   | Name | Value |
   | --- | --- |
   | `SPOTIFY_CLIENT_ID` | from step 1 |
   | `SPOTIFY_CLIENT_SECRET` | from step 1 |
   | `SPOTIFY_REFRESH_TOKEN` | printed by the helper in step 2 |

3. **Redeploy** so the function picks them up: Deployments → latest →
   **Retry deployment** (or push any commit).

### 4. Check it

- Visit `https://micahgen2.com/api/now-playing` — you should get JSON with
  `"configured":true`. Play a song and reload; `isPlaying` should be
  `true` with the track info.
- Reload the homepage: the pink "now playing" card appears under the
  profile card in the left sidebar. When nothing is playing it says
  "not listening to anything rn".

## Troubleshooting

- **Widget hidden / `"configured":false`** — env vars missing in
  Production, or you added them but did not redeploy. Preview deployments
  have separate variables; the widget on micahgen2.com uses Production.
- **`"error":"auth"`** — client id/secret/refresh token mismatch, e.g. the
  refresh token came from a different Spotify app, or the secret was
  rotated in the Spotify dashboard. Re-run the helper and update
  Cloudflare, then redeploy.
- **Always `isPlaying:false` while music plays** — check the app's
  **User Management** list includes your Spotify account (development
  mode), and that you approved the helper with the same account you listen
  with. Ads and podcast episodes intentionally show as not playing.
- **Redirect URI error in the helper** — the dashboard redirect URI must
  match `http://127.0.0.1:8888/callback` exactly (127.0.0.1, not
  localhost).

## How it works

`functions/api/now-playing.js` exchanges the refresh token at
`accounts.spotify.com/api/token`, calls
`api.spotify.com/v1/me/player/currently-playing`, and returns a small JSON
summary (title, artist, album, album art, Spotify link, progress). The
homepage polls it every 15 seconds, pauses polling when the tab is hidden,
and renders everything with `textContent` (no `innerHTML` of API data).
Responses are `Cache-Control: no-store` and never contain tokens.
