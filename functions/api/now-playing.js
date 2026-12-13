// Cloudflare Pages Function: GET /api/now-playing
//
// Returns what Micah is currently playing on Spotify, without ever exposing
// Spotify credentials to the browser. Secrets live in Cloudflare Pages
// environment variables (Production):
//   SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN
// See docs/spotify-now-playing.md for setup.
//
// If the env vars are not set yet, this returns { isPlaying: false,
// configured: false } with HTTP 200 so the site works before setup and the
// frontend simply hides the widget.

function json(body) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export async function onRequestGet(context) {
  const env = (context && context.env) || {};
  const clientId = env.SPOTIFY_CLIENT_ID;
  const clientSecret = env.SPOTIFY_CLIENT_SECRET;
  const refreshToken = env.SPOTIFY_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    return json({ isPlaying: false, configured: false });
  }

  try {
    // 1. Exchange the long-lived refresh token for a short-lived access token.
    const tokenResponse = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: "Basic " + btoa(clientId + ":" + clientSecret),
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refreshToken,
      }),
    });

    if (!tokenResponse.ok) {
      // Do not leak Spotify's error body or any credential details.
      return json({ isPlaying: false, configured: true, error: "auth" });
    }

    const tokenData = await tokenResponse.json();
    if (!tokenData || !tokenData.access_token) {
      return json({ isPlaying: false, configured: true, error: "auth" });
    }

    // 2. Ask Spotify what is playing right now.
    const playingResponse = await fetch(
      "https://api.spotify.com/v1/me/player/currently-playing",
      {
        headers: { Authorization: "Bearer " + tokenData.access_token },
      }
    );

    // 204 = nothing playing. Any other non-OK status: report not playing.
    if (playingResponse.status === 204 || !playingResponse.ok) {
      return json({ isPlaying: false, configured: true });
    }

    const data = await playingResponse.json();
    const item = data && data.item;

    // Ads, podcast episodes, and missing items are not tracks.
    if (!item || item.type !== "track") {
      return json({ isPlaying: false, configured: true });
    }

    const images =
      item.album && Array.isArray(item.album.images) ? item.album.images : [];
    // Prefer a mid-size image (usually index 1) to keep the widget light.
    const image = images[1] || images[0] || null;

    return json({
      isPlaying: Boolean(data.is_playing),
      configured: true,
      title: item.name || "",
      artist: Array.isArray(item.artists)
        ? item.artists.map((a) => a && a.name).filter(Boolean).join(", ")
        : "",
      album: (item.album && item.album.name) || "",
      albumImageUrl: image && image.url ? image.url : null,
      songUrl:
        item.external_urls && item.external_urls.spotify
          ? item.external_urls.spotify
          : null,
      progressMs: typeof data.progress_ms === "number" ? data.progress_ms : null,
      durationMs: typeof item.duration_ms === "number" ? item.duration_ms : null,
      timestamp: typeof data.timestamp === "number" ? data.timestamp : Date.now(),
    });
  } catch (err) {
    // Network/parse failure: widget shows "not listening", nothing leaks.
    return json({ isPlaying: false, configured: true, error: "unavailable" });
  }
}
