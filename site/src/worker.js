// WikiWords front door.
//   /ticket            a signed ticket, good for 2 minutes, for opening one room connection
//   /room/CODE?role=…  room WebSocket: checked here, then passed to the private rooms Worker
//   /test              checks that this network lets room connections through
//   everything else    the website (static files)
//
// The rooms Worker has no public address. The only way in is through here.
const CODE = /^[BCDFGHJKLMNPQRSTVWXZ]{4}$/;
const TICKET_MS = 2 * 60 * 1000;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const ip = req.headers.get("CF-Connecting-IP") || "local";
    if (url.pathname === "/ticket") {
      if (!sameSite(req, url)) return new Response("Forbidden", { status: 403 });
      if (!(await allow(env.TICKET_LIMIT, ip))) return new Response("Too many requests", { status: 429 });
      if (!env.TICKET_SECRET) return new Response("Rooms are not set up", { status: 503 });
      const exp = Date.now() + TICKET_MS;
      const t = exp + "." + (await sign(env.TICKET_SECRET, exp + "." + ip));
      return Response.json({ t }, { headers: { "cache-control": "no-store" } });
    }
    if (url.pathname === "/test") return testPage();
    if (url.pathname === "/echo") return echo(req, url);
    const m = url.pathname.match(/^\/room\/([A-Z]{4})$/);
    if (m) {
      if (!CODE.test(m[1])) return new Response("Not found", { status: 404 });
      if (req.headers.get("Upgrade") !== "websocket") return new Response("Expected a WebSocket", { status: 426 });
      if (!sameSite(req, url)) return new Response("Forbidden", { status: 403 });
      if (!env.TICKET_SECRET || !(await ticketOk(env.TICKET_SECRET, url.searchParams.get("t"), ip))) return new Response("Bad ticket", { status: 401 });
      const role = url.searchParams.get("role") === "host" ? "host" : "guest";
      if (!(await allow(role === "host" ? env.HOST_LIMIT : env.JOIN_LIMIT, ip))) return new Response("Too many requests", { status: 429 });
      // pass a clean request on to the private rooms Worker
      const inner = new URL("https://rooms.internal/room/" + m[1] + "?role=" + role);
      return env.ROOMS.fetch(new Request(inner, { headers: { Upgrade: "websocket" } }));
    }
    return env.ASSETS.fetch(req);
  },
};

// Browsers always send Origin on WebSockets and fetches from a page; it must be this site.
function sameSite(req, url) {
  const o = req.headers.get("Origin");
  return o === url.origin || (o === null && req.headers.get("Sec-Fetch-Site") === "same-origin");
}
async function allow(limiter, key) { return !limiter || (await limiter.limit({ key })).success; }
async function key(secret) {
  return crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
}
async function sign(secret, data) {
  const mac = await crypto.subtle.sign("HMAC", await key(secret), new TextEncoder().encode(data));
  return btoa(String.fromCharCode(...new Uint8Array(mac))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function ticketOk(secret, t, ip) {
  if (!t) return false;
  const [exp, mac] = t.split(".");
  if (!/^\d+$/.test(exp) || +exp < Date.now() || +exp > Date.now() + TICKET_MS) return false;
  const want = await sign(secret, exp + "." + ip);
  if (!mac || want.length !== mac.length) return false;
  let diff = 0; for (let i = 0; i < want.length; i++) diff |= want.charCodeAt(i) ^ mac.charCodeAt(i);
  return diff === 0;
}

// The test page carries its own script and style, allowed by a one-time nonce.
function testPage() {
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
  const csp = `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`;
  return new Response(TEST_PAGE.replace("<style>", `<style nonce="${nonce}">`).replace("<script>", `<script nonce="${nonce}">`), {
    headers: {
      "content-type": "text/html;charset=utf-8",
      "cache-control": "no-store",
      "content-security-policy": csp,
      "x-content-type-options": "nosniff",
      "referrer-policy": "strict-origin-when-cross-origin",
    },
  });
}

function echo(req, url) {
  if (req.headers.get("Upgrade") !== "websocket") return new Response("Expected a WebSocket", { status: 426 });
  if (!sameSite(req, url)) return new Response("Forbidden", { status: 403 });
  const [client, server] = Object.values(new WebSocketPair());
  server.accept();
  let n = 0;
  server.addEventListener("message", e => { if (++n > 5) return server.close(1000); server.send(e.data); });
  return new Response(null, { status: 101, webSocket: client });
}

const TEST_PAGE = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>WikiWords connection test</title>
<style>body{font:18px/1.5 system-ui,sans-serif;background:#1b1145;color:#fff;display:grid;place-items:center;min-height:100vh;margin:0;padding:20px;box-sizing:border-box;text-align:center}
.big{font-size:64px}a{color:#ffd23f}small{color:#b9b0e6}</style></head><body><div>
<div class="big" id="ico">⏳</div><h1 id="t">Checking your connection…</h1><p id="d"></p>
<small>This checks that WikiWords rooms can get through this network. <a href="/">Back to the game</a></small></div>
<script>
const set=(i,t,d)=>{ico.textContent=i;document.getElementById("t").textContent=t;document.getElementById("d").textContent=d||""};
const t0=performance.now();let done=false;
const ws=new WebSocket((location.protocol==="https:"?"wss://":"ws://")+location.host+"/echo");
ws.onopen=()=>ws.send("hello");
ws.onmessage=e=>{if(e.data==="hello"){done=true;set("✅","WikiWords rooms work here!","Round trip took "+Math.round(performance.now()-t0)+" ms. You can play together on this network.");ws.close()}};
ws.onerror=ws.onclose=()=>{if(!done){done=true;set("❌","This network blocks WikiWords rooms","The connection didn't get through. Try another network, or ask IT to allow this site.")}};
setTimeout(()=>{if(!done){done=true;set("❌","This network blocks WikiWords rooms","No answer after 10 seconds.");try{ws.close()}catch(e){}}},10000);
</script></body></html>`;
