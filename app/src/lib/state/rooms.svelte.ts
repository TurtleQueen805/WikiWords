/* Play together: private rooms on this site's server.
   The host's browser keeps the game. Friends join with a 4-letter code, and the server passes messages
   between the host and the guests (the host relays, so each guest only talks to the host).
   Kid-safe by design: no chat, no public room list, nothing stored anywhere. Names come from the lists
   below unless the host turns on typed names (for team meetings). */
import { SvelteMap, SvelteSet } from "svelte/reactivity";
import { COLORS } from "../constants";
import type { Info, Placed } from "../types";
import { fmt, norm, safeUrl, store } from "../util";
import { layoutBoard, setDirty } from "../board/engine";
import { Conn, MP_PREFIX, Peer, openPeer, type PeerError } from "../rooms/connection";
import { confetti } from "./confetti.svelte";
import { build, game, loadShared, markFound, render, resetColors, swirl, win } from "./game.svelte";
import { toast, ui } from "./ui.svelte";

const MP_ADJ = ["Happy", "Speedy", "Sleepy", "Brave", "Clever", "Sunny", "Jolly", "Mighty", "Cosmic", "Fuzzy", "Zippy", "Lucky", "Bouncy", "Sparkly", "Chill", "Witty"];
const MP_ANI = ["Turtle", "Otter", "Panda", "Fox", "Koala", "Penguin", "Owl", "Llama", "Dolphin", "Hedgehog", "Narwhal", "Gecko", "Badger", "Puffin", "Axolotl", "Capybara"];
export const MP_EMO = ["👋", "🎉", "😮", "😂", "🔥", "🐢"];
export const MP_COL = ["#ff4fa3", "#3de0ff", "#8cf56b", "#ffd23f", "#b98cff", "#ff8a3d", "#4dffc3", "#ff6b6b", "#7aa2ff", "#f9a8ff", "#c6ff4d", "#ffb84d", "#4dd2ff", "#ff4dd8", "#a0ffa0", "#ffe38a", "#9d8cff", "#ff9e9e", "#5effe0", "#e0a0ff"];
export type TeamId = "A" | "B";
export const TEAMS: Record<TeamId, { name: string; icon: string; color: string }> = { A: { name: "Team Comet", icon: "☄️", color: "#3de0ff" }, B: { name: "Team Nova", icon: "✨", color: "#ff4fa3" } };
export const MP_MAX = 20, MP_CHIPS = 6;
const MP_LET = "BCDFGHJKLMNPQRSTVWXZ"; // no vowels, so codes can't spell words

export type Mode = "coop" | "race" | "battle";
export type Player = { id: string; name: string; color: string; score: number; fin: number | null; team: TeamId; got?: SvelteSet<string>; hits?: number; miss?: number; place?: number };
type TeamFinds = { found: SvelteMap<string, string>; done: number | null };
export type Mp = {
  role: "host" | "guest"; mode: Mode; names: "fun" | "real"; code: string; peer: Peer; me: string; k: number; players: Player[];
  // host only
  seq?: number; by?: Record<string, string>; conns?: Map<string, { conn: Conn; id: string }>; lastEmo?: Record<string, number>;
  tf?: Record<TeamId, TeamFinds>; t0?: number; roundOn?: boolean;
  // team progress (host computes, guests receive)
  tp?: Record<TeamId, number> | null;
  // guest only
  conn?: Conn;
};
type TeamResult = { n: number; finds: number; total: number; fpm: number; acc: number; tries: number; time: number | null; mvp: string; mvpN: number };
export type Results = { teams: Record<TeamId, TeamResult>; wins: Record<"fpm" | "acc" | "speed", TeamId | "tie">; winner: TeamId | "tie" };
export type Emo = { key: number; name: string; color: string; e: string };

const funName = (n: unknown) => { const m = /^([A-Za-z]+) ([A-Za-z]+)$/.exec(String(n || "")); return !!m && MP_ADJ.includes(m[1]) && MP_ANI.includes(m[2]); };
export const cleanReal = (n: unknown) => { const s = String(n || "").normalize("NFC").replace(/\s+/g, " ").trim(); return /^[\p{L}\p{N} .'-]{1,16}$/u.test(s) ? s : ""; };
const rndName = () => MP_ADJ[(Math.random() * MP_ADJ.length) | 0] + " " + MP_ANI[(Math.random() * MP_ANI.length) | 0];

let savedNick = store.get("wikiwords-nick");
if (!funName(savedNick)) savedNick = rndName();

export const room = $state({
  mp: null as Mp | null,
  /** host choices on the Play together screen */
  mode: "coop" as Mode,
  names: "fun" as "fun" | "real",
  nick: savedNick!,
  real: store.get("wikiwords-real") || "",
  joinCode: "",
  status: "", statusErr: false,
  hosting: false, joining: false,
  results: null as Results | null,
  emos: [] as Emo[],
  emoWait: false,
});

// names other players may show: fun names always, typed names only in rooms that allow them
export const validName = (n: unknown) => funName(n) || (!!room.mp && room.mp.names === "real" && !!cleanReal(n) && cleanReal(n) === n);
export const mpMe = () => room.mp && room.mp.players.find(p => p.id === room.mp!.me);
const mpPl = (id: string) => room.mp && room.mp.players.find(p => p.id === id);
export const isGuest = () => !!room.mp && room.mp.role === "guest";

function status(t: string, err = false) { room.status = t; room.statusErr = err; }
const mpErr = (e: unknown) => {
  const t = (e as PeerError | undefined)?.type;
  return t === "peer-unavailable" ? "No room with that code. Check the letters with your friend." :
    t === "full" ? `That room is full (${MP_MAX} players max).` :
    t === "busy" ? "Lots of rooms being made from your network right now. Wait a minute and try again." :
    "Couldn't reach the game server. Check your internet, or open /test on this site to check your network.";
};

/* ----- host ----- */
export async function hostRoom() {
  status("Making your room…"); room.hosting = true;
  try {
    let peer: Peer | null = null, code = "";
    for (let i = 0; i < 5 && !peer; i++) {
      code = Array.from({ length: 4 }, () => MP_LET[(Math.random() * MP_LET.length) | 0]).join("");
      try { peer = await openPeer(MP_PREFIX + code); } catch (e) { if ((e as PeerError).type !== "unavailable-id") throw e; }
    }
    if (!peer) throw { type: "timeout" };
    room.mp = { role: "host", mode: room.mode, names: room.names, code, peer, me: "h", k: 1, seq: 1, by: {}, conns: new Map(), lastEmo: {}, players: [] };
    const mp = room.mp;
    mp.players.push({ id: "h", name: (room.names === "real" && cleanReal(room.real)) || room.nick, color: MP_COL[0], score: 0, fin: null, got: new SvelteSet(), team: "A", hits: 0, miss: 0 });
    const p = peer;
    p.on("connection", (conn: Conn) => { conn.on("data", d => hostData(conn, d)); conn.on("close", () => dropConn(conn)); conn.on("error", () => dropConn(conn)); });
    p.on("disconnected", () => { if (room.mp && room.mp.peer === p && !p.destroyed) p.reconnect(); });
    p.on("error", () => {});
    status(""); freshScores(); openMp();
  } catch (e) { status(mpErr(e), true); }
  room.hosting = false;
}
const sendAll = (m: unknown, except?: Conn) => { const mp = room.mp; if (!mp || mp.role !== "host") return; for (const [, c] of mp.conns!) if (c.conn !== except && c.conn.open) c.conn.send(m); };
const pubPlayers = () => room.mp!.players.map(({ id, name, color, score, fin, team }) => ({ id, name, color, score, fin, team }));
export const teamProg = (): Record<TeamId, number> | null => { const mp = room.mp; return mp && mp.tf ? { A: mp.tf.A.found.size, B: mp.tf.B.found.size } : null; };
const bcastPlayers = () => { const mp = room.mp!; if (mp.mode === "battle") mp.tp = teamProg(); sendAll({ t: "players", players: pubPlayers(), tp: mp.tp || null }); };
function puzzleMsg(team?: TeamId) {
  const mp = room.mp!;
  if (mp.mode === "battle") { const m = puzzleMsg0(); const tf = team && mp.tf![team]; m.found = tf ? [...tf.found].map(([w, pid]) => ({ w, color: (mpPl(pid) || { color: undefined }).color })) : []; return m; }
  return puzzleMsg0();
}
function puzzleMsg0() {
  const mp = room.mp!;
  return {
    t: "puzzle", k: mp.k, host: mpMe()!.name,
    p: { title: game.title, info: $state.snapshot(game.info), grid: $state.snapshot(game.grid), N: game.N, count: game.count, placed: game.placed.map(({ show, w, cells, color }) => ({ show, w, cells: [...cells], color })) },
    found: mp.mode === "coop" ? game.found.map(w => ({ w, color: (game.placed.find(p => p.w === w) || { color: undefined }).color as string | undefined })) : [] as { w: string; color?: string }[],
  };
}
function freshScores() {
  const mp = room.mp!;
  for (const p of mp.players) { p.fin = null; p.got = new SvelteSet(); p.score = 0; p.hits = 0; p.miss = 0; }
  if (mp.mode === "battle") {
    mp.tf = { A: { found: new SvelteMap(), done: null }, B: { found: new SvelteMap(), done: null } }; mp.t0 = Date.now(); mp.roundOn = true;
    const me = mpMe()!; for (const w of game.found) { mp.tf[me.team].found.set(w, "h"); me.score++; } return;
  }
  if (mp.mode === "race") { const me = mpMe()!; game.found.forEach(w => me.got!.add(w)); me.score = me.got!.size; }
  else for (const w of game.found) { const pl = mpPl(mp.by![w] || "h"); if (pl) pl.score++; }
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function hostData(conn: Conn, d: any) {
  const mp = room.mp;
  if (!mp || !d || typeof d !== "object") return; const ent = mp.conns!.get(conn.peer);
  if (d.t === "hello") {
    if (ent) return;
    if (mp.players.length >= MP_MAX) { conn.send({ t: "full" }); setTimeout(() => conn.close(), 400); return; }
    let name = (mp.names === "real" && cleanReal(d.real)) || (funName(d.name) ? d.name : rndName());
    if (mp.players.some(p => p.name === name)) {
      const base = name.slice(0, 13); let i = 2;
      if (funName(name)) do name = rndName(); while (mp.players.some(p => p.name === name));
      else { while (mp.players.some(p => p.name === base + " " + i)) i++; name = base + " " + i; }
    }
    const id = "p" + mp.seq!++, color = MP_COL.find(c => !mp.players.some(p => p.color === c)) || MP_COL[mp.seq! % MP_COL.length];
    const nA = mp.players.filter(p => p.team === "A").length, nB = mp.players.length - nA, team: TeamId = nA < nB ? "A" : nB < nA ? "B" : Math.random() < 0.5 ? "A" : "B";
    mp.players.push({ id, name, color, score: 0, fin: null, got: new SvelteSet(), team, hits: 0, miss: 0 }); mp.conns!.set(conn.peer, { conn, id });
    conn.send({ t: "welcome", you: id, mode: mp.mode, names: mp.names, code: mp.code, name }); conn.send(puzzleMsg(team)); bcastPlayers();
    toast(`${name} joined 👋`); return;
  }
  if (!ent) return; const pl = mpPl(ent.id); if (!pl) return;
  if (d.t === "find" && d.k === mp.k && typeof d.w === "string") applyFind(pl, d.w);
  else if (d.t === "emo") hostEmo(pl, d.e);
  else if (d.t === "fin" && d.k === mp.k) hostFinish(pl, +d.time || 0);
  else if (d.t === "miss" && d.k === mp.k && mp.mode === "battle" && mp.roundOn) pl.miss!++;
}
function dropConn(conn: Conn) {
  const mp = room.mp; if (!mp || mp.role !== "host") return; const ent = mp.conns!.get(conn.peer); if (!ent) return; mp.conns!.delete(conn.peer);
  const pl = mpPl(ent.id); mp.players = mp.players.filter(p => p.id !== ent.id); if (pl) toast(`${pl.name} left`); bcastPlayers();
}
function applyFind(pl: Player, w: string) {
  const mp = room.mp!; const p = game.placed.find(x => x.w === w); if (!p) return;
  if (mp.mode === "race") { if (!pl.got!.has(w)) { pl.got!.add(w); pl.score = pl.got!.size; bcastPlayers(); } return; }
  if (mp.mode === "battle") { if (mp.roundOn) battleFind(pl, p); return; }
  if (markFound(w, { color: pl.color, by: pl.name })) { mp.by![w] = pl.id; pl.score++; }
  sendAll({ t: "found", k: mp.k, w, color: p.color, by: mp.by![w] }); bcastPlayers();
}
function hostFinish(pl: Player, time: number) {
  const mp = room.mp!; if (mp.mode !== "race" || pl.fin != null || pl.got!.size < game.placed.length) return;
  const place = mp.players.filter(p => p.fin != null).length + 1; pl.fin = time; pl.place = place;
  const m = { t: "finish", id: pl.id, place, time }; sendAll(m); onFinish(m); bcastPlayers();
}
function hostEmo(pl: Player, e: string) {
  const mp = room.mp!; if (!MP_EMO.includes(e)) return; const now = Date.now(); if (now - (mp.lastEmo![pl.id] || 0) < 1200) return; mp.lastEmo![pl.id] = now;
  const m = { t: "emo", id: pl.id, e }; sendAll(m); showEmo(m);
}
/** called by build(): the host's new puzzle goes to everyone */
export function mpPuzzle(keep: boolean) {
  const mp = room.mp; if (!mp || mp.role !== "host" || keep) return; mp.k++; mp.by = {};
  if (mp.mode === "battle") {
    splitTeams(); freshScores(); ui.resOpen = false;
    for (const [, c] of mp.conns!) { const pl = mpPl(c.id); if (pl && c.conn.open) c.conn.send(puzzleMsg(pl.team)); }
    sendAll({ t: "round" }); const me = mpMe()!; toast(`New round! You're on ${TEAMS[me.team].icon} ${TEAMS[me.team].name}`);
  } else { freshScores(); sendAll(puzzleMsg()); }
  bcastPlayers();
}

/* ----- team battle: two random, even teams; each team shares its own finds ----- */
function splitTeams() {
  const ps = [...room.mp!.players]; for (let i = ps.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [ps[i], ps[j]] = [ps[j], ps[i]]; }
  const first: TeamId = Math.random() < 0.5 ? "A" : "B", other: TeamId = first === "A" ? "B" : "A"; ps.forEach((p, i) => (p.team = i % 2 ? other : first));
}
function sendTeam(team: TeamId, m: unknown) { const mp = room.mp!; for (const [, c] of mp.conns!) { const pl = mpPl(c.id); if (pl && pl.team === team && c.conn.open) c.conn.send(m); } }
// host: someone (maybe the host) found word p for their team
function battleFind(pl: Player, p: Placed, local = false) {
  const mp = room.mp!; const tf = mp.tf![pl.team]; pl.hits!++;
  if (!tf.found.has(p.w)) { tf.found.set(p.w, pl.id); pl.score++; if (!local && pl.team === mpMe()!.team) markFound(p.w, { color: pl.color, by: pl.name }); }
  const by = tf.found.get(p.w)!; sendTeam(pl.team, { t: "found", k: mp.k, w: p.w, color: (mpPl(by) || pl).color, by });
  if (tf.found.size >= game.placed.length && !tf.done) {
    tf.done = Date.now(); const m = { t: "teamdone", team: pl.team, time: (tf.done - mp.t0!) / 1000 }; sendAll(m); onTeamDone(m);
    if (mp.tf!.A.done && mp.tf!.B.done) setTimeout(endRound, 1200);
  }
  bcastPlayers();
}
function onTeamDone(d: { team: string; time: number }) { const T = TEAMS[d.team as TeamId]; if (!T) return; toast(`${T.icon} ${T.name} found every word in ${fmt(+d.time || 0)}!`); }
export function endRound() {
  const mp = room.mp; if (!mp || mp.role !== "host" || mp.mode !== "battle" || !mp.roundOn) return; mp.roundOn = false;
  const now = Date.now(), r = { teams: {}, wins: {} } as Results;
  for (const t of ["A", "B"] as TeamId[]) {
    const ms = mp.players.filter(p => p.team === t), tf = mp.tf![t], end = tf.done || now, mins = Math.max(1 / 60, (end - mp.t0!) / 60000);
    const hits = ms.reduce((a, p) => a + (p.hits || 0), 0), tries = hits + ms.reduce((a, p) => a + (p.miss || 0), 0), mvp = [...ms].sort((a, b) => b.score - a.score)[0];
    r.teams[t] = { n: ms.length, finds: tf.found.size, total: game.placed.length, fpm: ms.length ? tf.found.size / mins / ms.length : 0, acc: tries ? hits / tries : 0, tries,
      time: tf.done ? (tf.done - mp.t0!) / 1000 : null, mvp: mvp && mvp.score ? mvp.name : "", mvpN: mvp ? mvp.score : 0 };
  }
  const A = r.teams.A, B = r.teams.B, cmp = (a: number, b: number, lowWins = false): TeamId | "tie" => (Math.abs(a - b) < 1e-9 ? "tie" : (lowWins ? a < b : a > b) ? "A" : "B");
  r.wins.fpm = cmp(+A.fpm.toFixed(2), +B.fpm.toFixed(2)); r.wins.acc = cmp(Math.round(A.acc * 100), Math.round(B.acc * 100));
  r.wins.speed = A.time == null && B.time == null ? "tie" : A.time == null ? "B" : B.time == null ? "A" : cmp(Math.round(A.time), Math.round(B.time), true);
  const wA = Object.values(r.wins).filter(x => x === "A").length, wB = Object.values(r.wins).filter(x => x === "B").length;
  r.winner = wA > wB ? "A" : wB > wA ? "B" : "tie";
  sendAll({ t: "results", r }); showResults(r);
}
function showResults(r: Results) {
  if (!r || !r.teams || !r.teams.A || !r.teams.B) return;
  room.results = r; ui.winOpen = false; ui.resOpen = true; confetti();
}

/* ----- guest ----- */
export async function joinRoom(raw: string) {
  const code = raw.toUpperCase().replace(/[^A-Z]/g, "");
  if (code.length !== 4) { status("Room codes have 4 letters.", true); return false; }
  status("Joining room " + code + "…"); room.joining = true;
  try {
    const peer = await openPeer();
    await new Promise<void>((res, rej) => {
      const conn = peer.connect(MP_PREFIX + code);
      const t = setTimeout(() => rej({ type: "timeout" }), 12000);
      peer.on("error", e => { clearTimeout(t); rej(e); });
      conn.on("open", () => conn.send({ t: "hello", name: room.nick, real: cleanReal(room.real), v: 2 }));
      conn.on("data", d => {
        if (!d || typeof d !== "object") return;
        if (d.t === "full") { clearTimeout(t); rej({ type: "full" }); return; }
        if (d.t === "welcome" && !room.mp) {
          clearTimeout(t);
          room.mp = { role: "guest", mode: ["race", "battle"].includes(d.mode) ? d.mode : "coop", names: d.names === "real" ? "real" : "fun", code, peer, conn, me: String(d.you), k: 0, players: [] };
          peer.removeAllListeners("error"); peer.on("error", () => {}); res(); return;
        }
        if (room.mp && room.mp.conn === conn) guestData(d);
      });
      conn.on("close", () => { if (room.mp && room.mp.conn === conn) mpEnd("The host ended the room. You can keep playing on your own."); });
    }).catch(e => { peer.destroy(); throw e; });
    status(""); closeMp();
  } catch (e) { status(mpErr(e), true); }
  room.joining = false;
  return true;
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function guestData(d: any) {
  const mp = room.mp!;
  if (d.t === "puzzle") loadPuzzle(d);
  else if (d.t === "players" && Array.isArray(d.players)) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mp.players = d.players.slice(0, MP_MAX).map((p: any) => ({ id: String(p.id), name: validName(p.name) ? p.name : "Player", color: MP_COL.includes(p.color) ? p.color : "#ffffff", score: +p.score || 0, fin: p.fin == null ? null : +p.fin, team: p.team === "B" ? "B" : "A" }));
    mp.tp = d.tp && typeof d.tp === "object" ? { A: +d.tp.A || 0, B: +d.tp.B || 0 } : null;
  }
  else if (d.t === "teamdone") onTeamDone(d);
  else if (d.t === "results") showResults(d.r);
  else if (d.t === "round") { ui.resOpen = false; setTimeout(() => { const me = mpMe(); if (me) toast(`New round! You're on ${TEAMS[me.team].icon} ${TEAMS[me.team].name}`); }, 400); }
  else if (d.t === "found" && d.k === mp.k && mp.mode !== "race") {
    const p = game.placed.find(x => x.w === d.w); if (!p) return;
    if (MP_COL.includes(d.color)) p.color = d.color;
    const by = mpPl(d.by); markFound(p.w, { by: by && by.id !== mp.me ? by.name : undefined, quiet: !by || by.id === mp.me }); setDirty();
  }
  else if (d.t === "emo") showEmo(d);
  else if (d.t === "finish") onFinish(d);
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function loadPuzzle(d: any) {
  const p = d.p;
  if (!p || !Array.isArray(p.grid) || !Array.isArray(p.placed) || !(p.N >= 5 && p.N <= 30) || p.grid.length !== p.N) return;
  const grid: string[][] = p.grid.map((r: unknown[]) => Array.from({ length: p.N }, (_, c) => String((r || [])[c] || "A").slice(0, 1)));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const placed: Placed[] = p.placed.slice(0, 60).map((x: any) => ({ show: String(x.show).slice(0, 30), w: norm(String(x.w)), cells: (x.cells || []).map(Number).filter((c: number) => c >= 0 && c < p.N * p.N), color: MP_COL.concat(COLORS).includes(x.color) ? x.color : COLORS[0] }));
  const I = p.info || {}; const facts: Record<string, string> = {}; for (const k in I.facts || {}) facts[norm(k)] = String(I.facts[k]).slice(0, 600);
  const info: Info = { summary: String(I.summary || "").slice(0, 1500), facts, url: safeUrl(I.url), thumb: safeUrl(I.thumb) };
  room.mp!.k = d.k;
  loadShared({ title: String(p.title || "").slice(0, 120), info, grid, N: p.N, count: +p.count || placed.length, placed, found: Array.isArray(d.found) ? d.found : [] }, c => !!c && MP_COL.includes(c));
  toast(`${validName(d.host) ? d.host : "The host"} started ${room.mp!.mode === "race" ? "a race" : "a puzzle"}: ${game.title}`);
}

/* ----- both ----- */
/** highlight colour for your own finds in a room */
export const mpColor = () => { const mp = room.mp, me = mpMe(); return mp && mp.mode !== "race" && me ? me.color : undefined; };
/** a selection that isn't a word (counts against accuracy in team battle) */
export function mpMiss() {
  const mp = room.mp; if (!mp || mp.mode !== "battle") return;
  if (mp.role === "host") { if (mp.roundOn) mpMe()!.miss!++; } else mp.conn!.send({ t: "miss", k: mp.k });
}
/** right after you find a word */
export function mpLocalFindHook(p: Placed) {
  const mp = room.mp; if (!mp) return; const me = mpMe()!;
  if (mp.role === "host" && mp.mode === "battle") { if (mp.roundOn) battleFind(me, p, true); return; }
  if (mp.role === "host") {
    if (mp.mode === "race") { me.got!.add(p.w); me.score = me.got!.size; }
    else { mp.by![p.w] = "h"; p.color = me.color; me.score++; sendAll({ t: "found", k: mp.k, w: p.w, color: p.color, by: "h" }); }
    bcastPlayers();
  } else { if (mp.mode !== "race" && me) p.color = me.color; mp.conn!.send({ t: "find", k: mp.k, w: p.w }); }
}
/** extra line for the win screen */
export function mpWinNote() {
  const mp = room.mp; if (!mp) return ""; const next = isGuest() ? " · the host picks what's next" : "";
  if (mp.mode === "battle") return " · scores appear when the other team finishes or the host ends the round";
  if (mp.mode === "race") { if (mp.role === "host") hostFinish(mpMe()!, game.elapsed); else mp.conn!.send({ t: "fin", k: mp.k, time: game.elapsed }); return next; }
  const top = [...mp.players].sort((a, b) => b.score - a.score)[0];
  return (mp.players.length > 1 && top ? ` · teamwork! Most finds: ${top.name} (${top.score})` : "") + next;
}
function onFinish(d: { id: string; place: number; time: number }) {
  const mp = room.mp!; const pl = mpPl(d.id); const name = pl ? pl.name : "Someone", medal = ["🥇", "🥈", "🥉"][d.place - 1] || "🏁";
  if (d.id === mp.me) { win.title = d.place === 1 ? ["You ", "won!"] : ["You came ", `#${+d.place}`]; win.sub += ` · ${medal} place ${+d.place} of ${mp.players.length}`; }
  else toast(`${medal} ${name} finished${d.place === 1 ? " first" : ` #${+d.place}`} in ${fmt(+d.time || 0)}!`);
}
let emoKey = 0;
function showEmo(d: { id: string; e: string }) {
  const mp = room.mp!; const pl = mpPl(d.id); if (!pl || !MP_EMO.includes(d.e)) return;
  const item = { key: ++emoKey, name: pl.id === mp.me ? "You" : pl.name, color: pl.color, e: d.e };
  room.emos = [...room.emos, item].slice(-4);
  setTimeout(() => (room.emos = room.emos.filter(x => x.key !== item.key)), 2700);
}
export function sendEmo(e: string) {
  const mp = room.mp; if (!mp || room.emoWait) return;
  if (mp.role === "host") hostEmo(mpMe()!, e); else mp.conn!.send({ t: "emo", e });
  room.emoWait = true; setTimeout(() => (room.emoWait = false), 1200);
}
export function mpEnd(msg?: string) {
  const m = room.mp; if (!m) return; room.mp = null;
  try { if (m.role === "host") { for (const [, c] of m.conns!) c.conn.close(); } else m.conn!.close(); } catch { /* closed */ }
  setTimeout(() => { try { m.peer.destroy(); } catch { /* gone */ } }, 300); setBig(false);
  resetColors();
  room.emos = []; ui.resOpen = false; render(); closeMp(); if (msg) toast(msg);
}
export function setBig(on: boolean) { ui.big = on; setTimeout(layoutBoard, 50); }
export function openMp() { status(""); ui.mpOpen = true; }
export function closeMp() { ui.mpOpen = false; }
export function rerollNick() { let n; do n = rndName(); while (n === room.nick); room.nick = n; store.set("wikiwords-nick", n); }
export function setReal(v: string) { room.real = v; store.set("wikiwords-real", cleanReal(v)); }
/** host buttons */
export function freshGrid() { closeMp(); ui.winOpen = false; swirl(); build(); }
export function newRound() { ui.resOpen = false; swirl(); build(); }
export async function shareInvite() {
  const mp = room.mp; if (!mp) return; const url = location.origin + location.pathname + "?room=" + mp.code;
  try {
    if (navigator.share && matchMedia("(pointer:coarse)").matches) { await navigator.share({ title: "Play WikiWords with me", text: `Join my WikiWords room: ${mp.code}`, url }); return; }
    await navigator.clipboard.writeText(url); toast("Invite link copied 🔗");
  } catch (e) { if (e && (e as Error).name !== "AbortError") toast("Room code: " + mp.code); }
}
export function initRooms() {
  addEventListener("pagehide", () => { if (room.mp) try { room.mp.peer.destroy(); } catch { /* gone */ } });
  // an invite link (?room=CODE) opens the join screen with the code filled in
  const q = new URLSearchParams(location.search).get("room");
  if (q) {
    const c = q.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4); history.replaceState(null, "", location.pathname);
    if (c.length === 4) setTimeout(() => { ui.setupOpen = false; room.joinCode = c; openMp(); status("Pick a name, then press Join."); }, 0);
  }
}
