# Rooms server (Cloudflare)

Play-together rooms run on a Cloudflare Worker with one Durable Object per room
code. The host's browser still runs the game. The room object only passes messages
between the host and up to 19 guests over WebSockets. Nothing is stored, and the
room ends when the host leaves.

- `wrangler.toml` defines the Worker, the `Room` Durable Object and the pages
  allowed to open rooms (`ALLOWED_ORIGINS`).
- `src/index.js` is the server. `/test` is a page that checks whether a network
  lets rooms through.
- `.github/workflows/rooms.yml` deploys it on every push to `rooms/`, using the
  `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repo secrets.

Fits in the Workers Free plan: 100,000 requests a day, and incoming WebSocket
messages count 20 to 1. Idle rooms hibernate and cost nothing.

Run locally: `cd rooms && npx wrangler dev`, then in the browser console on the game
page set `window.__ROOMS_URL = "ws://127.0.0.1:8787"` before making a room.
