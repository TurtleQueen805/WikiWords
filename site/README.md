# Front door (Cloudflare Worker)

This Worker is the website and the only public way in to the game server.

- Serves the site files (the build in `_site`, made by `release.yml`).
- `/ticket` gives the page a signed ticket that's good for 2 minutes. Opening a room
  needs one.
- `/room/CODE` checks that the request comes from this site, that the ticket is
  valid and that the address isn't over its limits (10 rooms made and 60 joins a minute).
  Then it passes the WebSocket to the private rooms Worker (`../rooms`) over a
  service binding. The rooms Worker has no address of its own.
- `/test` checks whether a network lets room connections through.

Deployed by `.github/workflows/release.yml`. The ticket secret (`TICKET_SECRET`) is
made on the first deploy and stays on Cloudflare.

Run locally with both Workers:

```sh
mkdir -p _site && cp -r index.html sw.js manifest.webmanifest icons _site/
echo TICKET_SECRET=dev > site/.dev.vars
npx wrangler dev -c site/wrangler.toml -c rooms/wrangler.toml
```
