#!/usr/bin/env node
// One-time local helper: get a Spotify refresh token for the now-playing
// widget. No dependencies; needs Node 18+ (built-in fetch).
//
// Usage (run on your own computer, never paste secrets into chat):
//   SPOTIFY_CLIENT_ID=... SPOTIFY_CLIENT_SECRET=... \
//     node tools/get-spotify-refresh-token.mjs
//
// On Windows PowerShell:
//   $env:SPOTIFY_CLIENT_ID="..."; $env:SPOTIFY_CLIENT_SECRET="..."
//   node tools/get-spotify-refresh-token.mjs
//
// Before running, add this exact redirect URI to your app at
// https://developer.spotify.com/dashboard :
//   http://127.0.0.1:8888/callback
//
// The refresh token is printed ONCE in your terminal. Paste it directly into
// Cloudflare Pages env vars. This script never writes secrets to a file.

import http from "node:http";
import crypto from "node:crypto";

const REDIRECT_URI = "http://127.0.0.1:8888/callback";
const SCOPES = "user-read-currently-playing user-read-playback-state";

const clientId = process.env.SPOTIFY_CLIENT_ID;
const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

if (!clientId || !clientSecret) {
  console.error(
    "Missing SPOTIFY_CLIENT_ID / SPOTIFY_CLIENT_SECRET environment variables.\n" +
      "Set them in your terminal first (see docs/spotify-now-playing.md)."
  );
  process.exit(1);
}

const state = crypto.randomBytes(16).toString("hex");
const authUrl =
  "https://accounts.spotify.com/authorize?" +
  new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    scope: SCOPES,
    redirect_uri: REDIRECT_URI,
    state,
  }).toString();

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://127.0.0.1:8888");
    if (url.pathname !== "/callback") {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("not found");
      return;
    }

    const code = url.searchParams.get("code");
    const returnedState = url.searchParams.get("state");
    const error = url.searchParams.get("error");

    if (error || !code || returnedState !== state) {
      res.writeHead(400, { "Content-Type": "text/html; charset=utf-8" });
      res.end("<h1>spotify auth failed</h1><p>check the terminal, then close this tab.</p>");
      console.error("Auth failed:", error || "missing code or state mismatch");
      server.close();
      process.exitCode = 1;
      return;
    }

    const tokenResponse = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization:
          "Basic " + Buffer.from(clientId + ":" + clientSecret).toString("base64"),
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: REDIRECT_URI,
      }),
    });

    const data = await tokenResponse.json().catch(() => null);
    if (!tokenResponse.ok || !data || !data.refresh_token) {
      res.writeHead(500, { "Content-Type": "text/html; charset=utf-8" });
      res.end("<h1>token exchange failed</h1><p>check the terminal, then close this tab.</p>");
      console.error(
        "Token exchange failed with HTTP " + tokenResponse.status + ". " +
          "Double-check the client id/secret and that the redirect URI in the " +
          "Spotify dashboard is exactly " + REDIRECT_URI
      );
      server.close();
      process.exitCode = 1;
      return;
    }

    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(
      "<h1>done!</h1><p>your refresh token is in the terminal. " +
        "paste it straight into cloudflare, then close this tab.</p>"
    );

    console.log("\nSPOTIFY_REFRESH_TOKEN (paste this into Cloudflare Pages env vars):\n");
    console.log(data.refresh_token);
    console.log(
      "\nAlso add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET there. " +
        "Do not commit any of these to git or paste them into chat."
    );
    server.close();
  } catch (err) {
    console.error("Unexpected error:", err && err.message ? err.message : err);
    try {
      res.writeHead(500, { "Content-Type": "text/plain" });
      res.end("error");
    } catch {}
    server.close();
    process.exitCode = 1;
  }
});

server.listen(8888, "127.0.0.1", () => {
  console.log("Open this URL in your browser and approve access:\n");
  console.log(authUrl);
  console.log("\nWaiting for the redirect to " + REDIRECT_URI + " ...");
});

setTimeout(() => {
  console.error("Timed out after 5 minutes. Run the script again.");
  server.close();
  process.exit(1);
}, 5 * 60 * 1000).unref();
