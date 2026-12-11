// WikiWords rooms server (private).
//   /room/CODE?role=host   WebSocket for the player who makes the room
//   /room/CODE?role=guest  WebSocket for everyone who joins with the code
// Reached only through the front door Worker in site/.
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
const CLOSE = { taken: 4409, noRoom: 4404, full: 4403, hostLeft: 4000, tooBig: 4413, spam: 4429, idle: 4408 };
// Abuse guards
const RATE_WINDOW_MS = 10000;
const GUEST_MSGS_PER_WINDOW = 40;  // a fast player finds a word every second or two
const HOST_MSGS_PER_WINDOW = 1000; // the host relays to up to 19 guests
const IDLE_MS = 30 * 60 * 1000;    // close a room after 30 minutes with no game messages
const MAX_ROOM_MS = 4 * 60 * 60 * 1000; // and after 4 hours whatever happens

export default {
  // Only the front door Worker (site/) can call this, over a service binding:
  // this Worker has no public URL or route. The front door has already checked
  // the origin, the signed ticket and the per-address limits.
  async fetch(req, env) {
    const url = new URL(req.url);
    const m = url.pathname.match(/^\/room\/([A-Z]{4})$/);
    if (!m || !CODE.test(m[1])) return new Response("Not found", { status: 404 });
    if (req.headers.get("Upgrade") !== "websocket") return new Response("Expected a WebSocket", { status: 426 });
    return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(req);
  },
};

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.max = parseInt(env.MAX_PLAYERS || "20", 10);
    // keepalive pings are answered without waking the room
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
    this.rate = new Map(); // socket -> {start, n}, in memory only
    this.banned = new WeakSet();
    this.active = false;
  }
  tooFast(ws, max) {
    const now = Date.now();
    let r = this.rate.get(ws);
    if (!r || now - r.start > RATE_WINDOW_MS) { r = { start: now, n: 0 }; this.rate.set(ws, r); }
    return ++r.n > max;
  }
  closeAll(code, why) { for (const w of this.ctx.getWebSockets()) try { w.close(code, why); } catch {} }
  // Every 30 minutes: close the room if nobody sent a game message (waking up from
  // hibernation also means nobody did), or if it's older than 4 hours.
  async alarm() {
    const born = (await this.ctx.storage.get("born")) || 0;
    if (!this.active || Date.now() - born > MAX_ROOM_MS || !this.host()) {
      this.closeAll(CLOSE.idle, "room closed");
      await this.ctx.storage.deleteAll();
      return;
    }
    this.active = false;
    await this.ctx.storage.setAlarm(Date.now() + IDLE_MS);
  }
  host() { return this.ctx.getWebSockets("host")[0]; }
  async fetch(req) {
    const role = new URL(req.url).searchParams.get("role");
    const [client, server] = Object.values(new WebSocketPair());
    const host = this.host();
    let reject = 0;
    if (role === "host") {
      if (host) reject = CLOSE.taken;
      else {
        this.ctx.acceptWebSocket(server, ["host"]); server.serializeAttachment({ role: "host" }); server.send(OK);
        this.active = true;
        await this.ctx.storage.put("born", Date.now());
        await this.ctx.storage.setAlarm(Date.now() + IDLE_MS);
      }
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
    if (this.banned.has(ws)) return;
    if (this.tooFast(ws, a.role === "host" ? HOST_MSGS_PER_WINDOW : GUEST_MSGS_PER_WINDOW)) {
      this.banned.add(ws);
      try { ws.close(CLOSE.spam, "too many messages"); } catch {}
      this.gone(ws); return;
    }
    this.active = true;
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
    this.rate.delete(ws);
    const a = ws.deserializeAttachment() || {};
    if (a.role === "host") {
      for (const g of this.ctx.getWebSockets("guest")) try { g.close(CLOSE.hostLeft, "host left"); } catch {}
      this.ctx.storage.deleteAll().catch(() => {});
    } else if (a.role === "guest") this.left(a.id);
  }
  left(id) { const h = this.host(); if (h) try { h.send(JSON.stringify({ left: id })); } catch {} }
}
