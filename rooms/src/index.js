// WikiWords rooms server.
//   GET /room/CODE?role=host   WebSocket for the player who makes the room
//   GET /room/CODE?role=guest  WebSocket for everyone who joins with the code
//   GET /test                  a page that checks WebSockets get through your network
//
// Each room code maps to one Durable Object. It only passes messages between the
// host and the guests (the host's browser runs the game, as before), so nothing is
// stored and the room is gone once the host leaves. It uses the hibernation API, so
// an idle room costs nothing.
import { DurableObject } from "cloudflare:workers";

const CODE = /^[BCDFGHJKLMNPQRSTVWXZ]{4}$/;
const GUEST_MSG_MAX = 4000;      // guests only send small messages (finds, emoji, hello)
const HOST_MSG_MAX = 400000;     // the host sends whole puzzles

const OK = '{"ok":true}';     // first message on every accepted socket
// Close codes the page understands
const CLOSE = { taken: 4409, noRoom: 4404, full: 4403, hostLeft: 4000, tooBig: 4413 };

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/test") return new Response(TEST_PAGE, { headers: { "content-type": "text/html;charset=utf-8" } });
    if (url.pathname === "/echo") return echo(req);
    const m = url.pathname.match(/^\/room\/([A-Z]{4})$/);
    if (!m || !CODE.test(m[1])) return new Response("Not found", { status: 404 });
    if (req.headers.get("Upgrade") !== "websocket") return new Response("Expected a WebSocket", { status: 426 });
    const origin = req.headers.get("Origin") || "";
    const allowed = (env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean);
    if (allowed.length && !allowed.includes(origin)) return new Response("Forbidden", { status: 403 });
    return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(req);
  },
};

function echo(req) {
  if (req.headers.get("Upgrade") !== "websocket") return new Response("Expected a WebSocket", { status: 426 });
  const [client, server] = Object.values(new WebSocketPair());
  server.accept();
  server.addEventListener("message", e => server.send(e.data));
  return new Response(null, { status: 101, webSocket: client });
}

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.max = parseInt(env.MAX_PLAYERS || "20", 10);
    // keepalive pings are answered without waking the room
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
  }
  host() { return this.ctx.getWebSockets("host")[0]; }
  async fetch(req) {
    const role = new URL(req.url).searchParams.get("role");
    const [client, server] = Object.values(new WebSocketPair());
    const host = this.host();
    let reject = 0;
    if (role === "host") {
      if (host) reject = CLOSE.taken;
      else { this.ctx.acceptWebSocket(server, ["host"]); server.serializeAttachment({ role: "host" }); server.send(OK); }
    } else {
      if (!host) reject = CLOSE.noRoom;
      else if (this.ctx.getWebSockets("guest").length >= this.max - 1) reject = CLOSE.full;
      else {
        const id = crypto.randomUUID().replace(/-/g, "").slice(0, 10);
        this.ctx.acceptWebSocket(server, ["guest", "g:" + id]);
        server.serializeAttachment({ role: "guest", id });
        server.send(OK);
      }
    }
    if (reject) { server.accept(); server.close(reject, "rejected"); }
    return new Response(null, { status: 101, webSocket: client });
  }
  async webSocketMessage(ws, msg) {
    if (typeof msg !== "string") return;
    const a = ws.deserializeAttachment() || {};
    if (a.role === "host") {
      if (msg.length > HOST_MSG_MAX) return;
      let o; try { o = JSON.parse(msg); } catch { return; }
      const g = o && typeof o.to === "string" ? this.ctx.getWebSockets("g:" + o.to)[0] : null;
      if (!g) return;
      if (o.kick) { try { g.close(CLOSE.full, "closed by host"); } catch {} this.left(o.to); return; }
      if (typeof o.d === "string") try { g.send(o.d); } catch {}
    } else if (a.role === "guest") {
      if (msg.length > GUEST_MSG_MAX) return;
      const h = this.host();
      if (h) try { h.send(JSON.stringify({ from: a.id, d: msg })); } catch {}
    }
  }
  async webSocketClose(ws) { this.gone(ws); }
  async webSocketError(ws) { this.gone(ws); }
  gone(ws) {
    const a = ws.deserializeAttachment() || {};
    if (a.role === "host") {
      for (const g of this.ctx.getWebSockets("guest")) try { g.close(CLOSE.hostLeft, "host left"); } catch {}
    } else if (a.role === "guest") this.left(a.id);
  }
  left(id) { const h = this.host(); if (h) try { h.send(JSON.stringify({ left: id })); } catch {} }
}

const TEST_PAGE = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>WikiWords connection test</title>
<style>body{font:18px/1.5 system-ui,sans-serif;background:#1b1145;color:#fff;display:grid;place-items:center;min-height:100vh;margin:0;padding:20px;box-sizing:border-box;text-align:center}
.big{font-size:64px}b{color:#ffd23f}small{color:#b9b0e6}</style></head><body><div>
<div class="big" id="ico">⏳</div><h1 id="t">Checking your connection…</h1><p id="d"></p>
<small>This checks that WikiWords rooms can get through this network.</small></div>
<script>
const set=(i,t,d)=>{ico.textContent=i;document.getElementById("t").textContent=t;document.getElementById("d").textContent=d||""};
const t0=performance.now();let done=false;
const ws=new WebSocket((location.protocol==="https:"?"wss://":"ws://")+location.host+"/echo");
ws.onopen=()=>ws.send("hello");
ws.onmessage=e=>{if(e.data==="hello"){done=true;set("✅","WikiWords rooms work here!","Round trip took "+Math.round(performance.now()-t0)+" ms. You can play together on this network.");ws.close()}};
ws.onerror=ws.onclose=()=>{if(!done){done=true;set("❌","This network blocks WikiWords rooms","WebSockets to this server didn't get through. Try another network, or ask IT to allow *.workers.dev.")}};
setTimeout(()=>{if(!done){done=true;set("❌","This network blocks WikiWords rooms","No answer after 10 seconds.");try{ws.close()}catch(e){}}},10000);
</script></body></html>`;
