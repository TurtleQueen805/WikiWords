/* Hosting: the host's browser keeps the game and relays everything between guests. */
import { SvelteMap, SvelteSet } from "svelte/reactivity";
import { type Conn, MP_PREFIX, type Peer, openPeer, type PeerError } from "../../rooms/connection";
import { game, markFound } from "../game.svelte";
import { toast, ui } from "../ui.svelte";
import { battleFind, splitTeams } from "./battle.svelte";
import { guestName, isWaiting, knock, leaveDoor } from "./bouncer.svelte";
import { CODE_LEN, MP_COL, MP_EMO, MP_LET, MP_MAX, TEAMS, type Player, type TeamId } from "./model";
import { cleanReal } from "./names";
import { onFinish, openMp, showEmo } from "./play.svelte";
import { mpErr, mpMe, mpPl, room, status } from "./room.svelte";

/* ----- host ----- */
export async function hostRoom() {
  status("Making your room…");
  room.hosting = true;
  try {
    let peer: Peer | null = null,
      code = "";
    for (let i = 0; i < 5 && !peer; i++) {
      code = Array.from({ length: CODE_LEN }, () => MP_LET[(Math.random() * MP_LET.length) | 0]).join("");
      try {
        peer = await openPeer(MP_PREFIX + code);
      } catch (e) {
        if ((e as PeerError).type !== "unavailable-id") throw e;
      }
    }
    if (!peer) throw { type: "timeout" };
    room.mp = {
      role: "host",
      mode: room.mode,
      names: room.names,
      door: room.door,
      waiting: [],
      code,
      peer,
      me: "h",
      k: 1,
      seq: 1,
      by: {},
      conns: new Map(),
      lastEmo: {},
      players: [],
    };
    const mp = room.mp;
    mp.players.push({
      id: "h",
      name: (room.names === "real" && cleanReal(room.real)) || room.nick,
      color: MP_COL[0],
      score: 0,
      fin: null,
      got: new SvelteSet(),
      team: "A",
      hits: 0,
      miss: 0,
    });
    const p = peer;
    p.on("connection", (conn: Conn) => {
      conn.on("data", d => hostData(conn, d));
      conn.on("close", () => dropConn(conn));
      conn.on("error", () => dropConn(conn));
    });
    p.on("disconnected", () => {
      if (room.mp && room.mp.peer === p && !p.destroyed) p.reconnect();
    });
    p.on("error", () => {});
    status("");
    freshScores();
    openMp();
  } catch (e) {
    status(mpErr(e), true);
  }
  room.hosting = false;
}
export const sendAll = (m: unknown, except?: Conn) => {
  const mp = room.mp;
  if (!mp || mp.role !== "host") return;
  for (const [, c] of mp.conns!) if (c.conn !== except && c.conn.open) c.conn.send(m);
};
const pubPlayers = () =>
  room.mp!.players.map(({ id, name, color, score, fin, team }) => ({ id, name, color, score, fin, team }));
export const teamProg = (): Record<TeamId, number> | null => {
  const mp = room.mp;
  return mp && mp.tf ? { A: mp.tf.A.found.size, B: mp.tf.B.found.size } : null;
};
export const bcastPlayers = () => {
  const mp = room.mp!;
  if (mp.mode === "battle") mp.tp = teamProg();
  sendAll({ t: "players", players: pubPlayers(), tp: mp.tp || null });
};
function puzzleMsg(team?: TeamId) {
  const mp = room.mp!;
  if (mp.mode === "battle") {
    const m = puzzleMsg0();
    const tf = team && mp.tf![team];
    m.found = tf ? [...tf.found].map(([w, pid]) => ({ w, color: (mpPl(pid) || { color: undefined }).color })) : [];
    return m;
  }
  return puzzleMsg0();
}
function puzzleMsg0() {
  const mp = room.mp!;
  return {
    t: "puzzle",
    k: mp.k,
    host: mpMe()!.name,
    p: {
      title: game.title,
      info: $state.snapshot(game.info),
      grid: $state.snapshot(game.grid),
      N: game.N,
      count: game.count,
      placed: game.placed.map(({ show, w, cells, color }) => ({ show, w, cells: [...cells], color })),
    },
    found:
      mp.mode === "coop"
        ? game.found.map(w => ({
            w,
            color: (game.placed.find(p => p.w === w) || { color: undefined }).color as string | undefined,
          }))
        : ([] as { w: string; color?: string }[]),
  };
}
function freshScores() {
  const mp = room.mp!;
  for (const p of mp.players) {
    p.fin = null;
    p.got = new SvelteSet();
    p.score = 0;
    p.hits = 0;
    p.miss = 0;
  }
  if (mp.mode === "battle") {
    mp.tf = { A: { found: new SvelteMap(), done: null }, B: { found: new SvelteMap(), done: null } };
    mp.t0 = Date.now();
    mp.roundOn = true;
    const me = mpMe()!;
    for (const w of game.found) {
      mp.tf[me.team].found.set(w, "h");
      me.score++;
    }
    return;
  }
  if (mp.mode === "race") {
    const me = mpMe()!;
    game.found.forEach(w => me.got!.add(w));
    me.score = me.got!.size;
  } else
    for (const w of game.found) {
      const pl = mpPl(mp.by![w] || "h");
      if (pl) pl.score++;
    }
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function hostData(conn: Conn, d: any) {
  const mp = room.mp;
  if (!mp || !d || typeof d !== "object") return;
  const ent = mp.conns!.get(conn.peer);
  if (d.t === "hello") {
    if (ent || isWaiting(conn.peer)) return;
    if (mp.players.length >= MP_MAX) return turnAway(conn, "full");
    if (mp.door !== "ask") return admit(conn, guestName(d));
    // the bouncer: they wait at the door, seeing nothing, until the host lets them in
    const w = knock(conn, d);
    if (!w) return turnAway(conn, "full");
    toast(`${w.name} wants to join 🚪`);
    openMp();
    return;
  }
  if (!ent) return;
  const pl = mpPl(ent.id);
  if (!pl) return;
  if (d.t === "find" && d.k === mp.k && typeof d.w === "string") applyFind(pl, d.w);
  else if (d.t === "emo") hostEmo(pl, d.e);
  else if (d.t === "fin" && d.k === mp.k) hostFinish(pl, +d.time || 0);
  else if (d.t === "miss" && d.k === mp.k && mp.mode === "battle" && mp.roundOn) pl.miss!++;
}
function turnAway(conn: Conn, why: "full" | "denied") {
  conn.send({ t: why });
  setTimeout(() => conn.close(), 400);
}
/** the host's answer to someone at the door */
export function answerDoor(peer: string, ok: boolean) {
  const mp = room.mp;
  const w = leaveDoor(peer);
  if (!mp || mp.role !== "host" || !w) return;
  if (!ok) turnAway(w.conn, "denied");
  else if (mp.players.length >= MP_MAX) turnAway(w.conn, "full");
  else admit(w.conn, guestName(w.want));
}
function admit(conn: Conn, name: string) {
  const mp = room.mp!;
  const id = "p" + mp.seq!++,
    color = MP_COL.find(c => !mp.players.some(p => p.color === c)) || MP_COL[mp.seq! % MP_COL.length];
  const nA = mp.players.filter(p => p.team === "A").length,
    nB = mp.players.length - nA,
    team: TeamId = nA < nB ? "A" : nB < nA ? "B" : Math.random() < 0.5 ? "A" : "B";
  mp.players.push({ id, name, color, score: 0, fin: null, got: new SvelteSet(), team, hits: 0, miss: 0 });
  mp.conns!.set(conn.peer, { conn, id });
  conn.send({ t: "welcome", you: id, mode: mp.mode, names: mp.names, code: mp.code, name });
  conn.send(puzzleMsg(team));
  bcastPlayers();
  toast(`${name} joined 👋`);
}
function dropConn(conn: Conn) {
  const mp = room.mp;
  if (!mp || mp.role !== "host") return;
  leaveDoor(conn.peer);
  const ent = mp.conns!.get(conn.peer);
  if (!ent) return;
  mp.conns!.delete(conn.peer);
  const pl = mpPl(ent.id);
  mp.players = mp.players.filter(p => p.id !== ent.id);
  if (pl) toast(`${pl.name} left`);
  bcastPlayers();
}
function applyFind(pl: Player, w: string) {
  const mp = room.mp!;
  const p = game.placed.find(x => x.w === w);
  if (!p) return;
  if (mp.mode === "race") {
    if (!pl.got!.has(w)) {
      pl.got!.add(w);
      pl.score = pl.got!.size;
      bcastPlayers();
    }
    return;
  }
  if (mp.mode === "battle") {
    if (mp.roundOn) battleFind(pl, p);
    return;
  }
  if (markFound(w, { color: pl.color, by: pl.name })) {
    mp.by![w] = pl.id;
    pl.score++;
  }
  sendAll({ t: "found", k: mp.k, w, color: p.color, by: mp.by![w] });
  bcastPlayers();
}
export function hostFinish(pl: Player, time: number) {
  const mp = room.mp!;
  if (mp.mode !== "race" || pl.fin != null || pl.got!.size < game.placed.length) return;
  const place = mp.players.filter(p => p.fin != null).length + 1;
  pl.fin = time;
  pl.place = place;
  const m = { t: "finish", id: pl.id, place, time };
  sendAll(m);
  onFinish(m);
  bcastPlayers();
}
export function hostEmo(pl: Player, e: string) {
  const mp = room.mp!;
  if (!MP_EMO.includes(e)) return;
  const now = Date.now();
  if (now - (mp.lastEmo![pl.id] || 0) < 1200) return;
  mp.lastEmo![pl.id] = now;
  const m = { t: "emo", id: pl.id, e };
  sendAll(m);
  showEmo(m);
}
/** called by build(): the host's new puzzle goes to everyone */
export function mpPuzzle(keep: boolean) {
  const mp = room.mp;
  if (!mp || mp.role !== "host" || keep) return;
  mp.k++;
  mp.by = {};
  if (mp.mode === "battle") {
    splitTeams();
    freshScores();
    ui.resOpen = false;
    for (const [, c] of mp.conns!) {
      const pl = mpPl(c.id);
      if (pl && c.conn.open) c.conn.send(puzzleMsg(pl.team));
    }
    sendAll({ t: "round" });
    const me = mpMe()!;
    toast(`New round! You're on ${TEAMS[me.team].icon} ${TEAMS[me.team].name}`);
  } else {
    freshScores();
    sendAll(puzzleMsg());
  }
  bcastPlayers();
}
