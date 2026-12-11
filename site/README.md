# Front door (Cloudflare Worker)

This Worker is the website and the only public way in to the game server.

- Serves the site files (the SvelteKit build in `app/build`).
- `/ticket` gives the page a signed ticket that's good for 2 minutes. Opening a room
  needs one.
- `/room/CODE` checks that the request comes from this site, that the ticket is
  valid and that the address isn't over its limits (10 rooms made and 60 joins a minute).
  Then it passes the WebSocket to the private rooms Worker (`../rooms`) over a
  service binding. The rooms Worker has no address of its own.
- `/test` checks whether a network lets room connections through.

Deployed by the Pipeline's deploy stage (`.github/workflows/deploy.yml`). The ticket secret (`TICKET_SECRET`) is
made on the first deploy and stays on Cloudflare.

Run locally with both Workers:

```sh
(cd app && pnpm build)
echo TICKET_SECRET=dev > site/.dev.vars
deploy/node_modules/.bin/wrangler dev -c site/wrangler.toml -c rooms/wrangler.toml
```
