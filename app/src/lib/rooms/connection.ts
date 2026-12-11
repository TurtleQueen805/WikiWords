/* Connection layer for play-together rooms.
   Rooms go through this site's own server (site/ in the repo, a Cloudflare Worker), which checks a
   short-lived signed ticket and passes the WebSocket to the private rooms server (rooms/, one Durable
   Object per room). Host and guests use the same tiny Peer/connection API, so the game code doesn't
   care how messages travel.
   Protocol: GET /ticket, then a WebSocket to /room/CODE?role=host|guest&t=TICKET. The server sends
   {"ok":true} on accept. The host receives {from,d} and {left}, and sends {to,d} or {to,kick}. */

export const MP_PREFIX = "wikiwords-room-";
export type PeerError = {
  type: "busy" | "network" | "unavailable-id" | "peer-unavailable" | "full" | "timeout" | "denied" | "closed";
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Fn = (...a: any[]) => void;

class Emitter {
  private _h: Record<string, Fn[]> = {};
  on(e: string, f: Fn) {
    (this._h[e] || (this._h[e] = [])).push(f);
    return this;
  }
  removeAllListeners(e: string) {
    delete this._h[e];
  }
  emit(e: string, ...a: unknown[]) {
    for (const f of [...(this._h[e] || [])])
      try {
        f(...a);
      } catch (x) {
        console.error(x);
      }
  }
}

const roomsUrl = () =>
  window.__ROOMS_URL ||
  (/^https?:$/.test(location.protocol) ? (location.protocol === "https:" ? "wss://" : "ws://") + location.host : "");
async function roomSocket(code: string, role: "host" | "guest") {
  const base = roomsUrl().replace(/\/$/, "");
  const r = await fetch(base.replace(/^ws/, "http") + "/ticket", { cache: "no-store" });
  if (!r.ok) throw { type: r.status === 429 ? "busy" : "network" } satisfies PeerError;
  const { t } = await r.json();
  return new WebSocket(base + "/room/" + code + "?role=" + role + "&t=" + encodeURIComponent(t));
}
const CF_OK = '{"ok":true}';

export class Peer extends Emitter {
  destroyed = false;
  conns = new Map<string, Conn>();
  id = "";
  code = "";
  ws?: WebSocket;
  pinger?: ReturnType<typeof setInterval>;
  constructor(id?: string) {
    super();
    if (id) {
      this.code = id.slice(MP_PREFIX.length);
      this._host(id);
    } else {
      this.id = "guest";
      setTimeout(() => this.emit("open", this.id), 0);
    }
  }
  _ping(ws: WebSocket) {
    return setInterval(() => {
      if (ws.readyState === 1) ws.send("ping");
    }, 25000);
  }
  async _host(id: string) {
    let ws: WebSocket;
    try {
      ws = this.ws = await roomSocket(this.code, "host");
    } catch (e) {
      this.emit("error", (e as PeerError)?.type ? e : { type: "network" });
      return;
    }
    if (this.destroyed) {
      ws.close(1000);
      return;
    }
    ws.onmessage = e => {
      if (e.data === "pong") return;
      if (e.data === CF_OK) {
        this.id = id;
        this.pinger = this._ping(ws);
        this.emit("open", id);
        return;
      }
      let o;
      try {
        o = JSON.parse(e.data);
      } catch {
        return;
      }
      if (o && typeof o.left === "string") {
        const c = this.conns.get(o.left);
        if (c) c._closed();
        return;
      }
      if (!o || typeof o.from !== "string" || typeof o.d !== "string") return;
      let m;
      try {
        m = JSON.parse(o.d);
      } catch {
        return;
      }
      let c = this.conns.get(o.from);
      if (!c) {
        if (!m || m.t !== "hello") return;
        c = new Conn(this, o.from, true);
        this.conns.set(o.from, c);
        this.emit("connection", c);
      }
      c.emit("data", m);
    };
    ws.onclose = e => {
      clearInterval(this.pinger);
      if (this.id !== id) {
        this.emit("error", { type: e.code === 4409 ? "unavailable-id" : "network" });
        return;
      }
      if (!this.destroyed) for (const c of [...this.conns.values()]) c._closed();
    };
  }
  connect(hostId: string) {
    const c = new Conn(this, hostId, false);
    c._join(hostId.slice(MP_PREFIX.length));
    return c;
  }
  reconnect() {
    /* the WebSocket layer has nothing to reconnect */
  }
  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    clearInterval(this.pinger);
    for (const c of [...this.conns.values()]) c.close();
    try {
      this.ws?.close(1000);
    } catch {
      /* closed */
    }
  }
}

export class Conn extends Emitter {
  open: boolean;
  done = false;
  ws?: WebSocket;
  pinger?: ReturnType<typeof setInterval>;
  constructor(
    public p: Peer,
    public peer: string,
    public host: boolean,
  ) {
    super();
    this.open = host;
  }
  send(m: unknown) {
    if (!this.open) return;
    const d = JSON.stringify(m);
    if (this.host) {
      if (this.p.ws && this.p.ws.readyState === 1) this.p.ws.send(JSON.stringify({ to: this.peer, d }));
    } else if (this.ws && this.ws.readyState === 1) this.ws.send(d);
  }
  async _join(code: string) {
    let ws: WebSocket;
    try {
      ws = this.ws = await roomSocket(code, "guest");
    } catch (e) {
      this.p.emit("error", (e as PeerError)?.type ? e : { type: "network" });
      return;
    }
    if (this.done) {
      ws.close(1000); // gave up while the ticket was on its way
      return;
    }
    ws.onmessage = e => {
      if (e.data === "pong") return;
      if (!this.open) {
        if (e.data === CF_OK) {
          this.open = true;
          this.pinger = this.p._ping(ws);
          this.emit("open");
        }
        return;
      }
      let m;
      try {
        m = JSON.parse(e.data);
      } catch {
        return;
      }
      this.emit("data", m);
    };
    ws.onclose = e => {
      clearInterval(this.pinger);
      if (!this.open && !this.done) {
        this.done = true;
        this.p.emit("error", { type: e.code === 4404 ? "peer-unavailable" : e.code === 4403 ? "full" : "network" });
        return;
      }
      this._closed();
    };
  }
  _closed() {
    if (this.done) return;
    this.done = true;
    this.open = false;
    clearInterval(this.pinger);
    this.emit("close");
  }
  close() {
    if (this.done) return;
    if (this.host) {
      try {
        this.p.ws!.send(JSON.stringify({ to: this.peer, kick: 1 }));
      } catch {
        /* closed */
      }
      this.p.conns.delete(this.peer);
    } else
      try {
        this.ws!.close(1000);
      } catch {
        /* closed */
      }
    this._closed();
  }
}

/** Open a peer (host: with its room id), failing after 12 seconds. */
export function openPeer(id?: string): Promise<Peer> {
  return new Promise((res, rej) => {
    const p = new Peer(id);
    const t = setTimeout(() => {
      p.destroy();
      rej({ type: "timeout" });
    }, 12000);
    p.on("open", () => {
      clearTimeout(t);
      p.removeAllListeners("error");
      res(p);
    });
    p.on("error", e => {
      clearTimeout(t);
      p.destroy();
      rej(e);
    });
  });
}
