/* Joining someone else's room. */
import { setDirty } from "../../board/engine";
import { COLORS } from "../../constants";
import { MP_PREFIX, openPeer } from "../../rooms/connection";
import type { Info, Placed } from "../../types";
import { norm, safeUrl } from "../../util";
import { game, loadShared, markFound } from "../game.svelte";
import { toast, ui } from "../ui.svelte";
import { onTeamDone, showResults } from "./battle.svelte";
import { CODE_LEN, MP_COL, MP_MAX, TEAMS } from "./model";
import { cleanReal } from "./names";
import { closeMp, mpEnd, onFinish, showEmo } from "./play.svelte";
import { mpErr, mpMe, mpPl, room, status, validName } from "./room.svelte";

/* ----- guest ----- */
export async function joinRoom(raw: string) {
  const code = raw.toUpperCase().replace(/[^A-Z]/g, "");
  if (code.length !== CODE_LEN) {
    status(`Room codes have ${CODE_LEN} letters.`, true);
    return false;
  }
  status("Joining room " + code + "…");
  room.joining = true;
  try {
    const peer = await openPeer();
    const conn = peer.connect(MP_PREFIX + code);
    await new Promise<void>((res, rej) => {
      let t = setTimeout(() => rej({ type: "timeout" }), 12000);
      cancelJoin = () => rej({ type: "left" });
      peer.on("error", e => {
        clearTimeout(t);
        rej(e);
      });
      conn.on("open", () => conn.send({ t: "hello", name: room.nick, real: cleanReal(room.real), v: 2 }));
      conn.on("data", d => {
        if (!d || typeof d !== "object") return;
        if (d.t === "full" || d.t === "denied") {
          clearTimeout(t);
          rej({ type: d.t });
          return;
        }
        if (d.t === "wait" && !room.mp) {
          // the host has a bouncer on: wait at the door (for up to 3 minutes)
          clearTimeout(t);
          t = setTimeout(() => rej({ type: "denied" }), 180000);
          room.atDoor = true;
          status("Knock knock! Waiting for the host to let you in…");
          return;
        }
        if (d.t === "welcome" && !room.mp) {
          clearTimeout(t);
          room.mp = {
            role: "guest",
            mode: ["race", "battle"].includes(d.mode) ? d.mode : "coop",
            names: d.names === "real" ? "real" : "fun",
            code,
            peer,
            conn,
            me: String(d.you),
            k: 0,
            players: [],
          };
          peer.removeAllListeners("error");
          peer.on("error", () => {});
          res();
          return;
        }
        if (room.mp && room.mp.conn === conn) guestData(d);
      });
      conn.on("close", () => {
        clearTimeout(t);
        rej({ type: "closed" }); // only matters while still joining
        if (room.mp && room.mp.conn === conn) mpEnd("The host ended the room. You can keep playing on your own.");
      });
    }).catch(e => {
      conn.close(); // so the host sees us leave the door
      peer.destroy();
      throw e;
    });
    status("");
    closeMp();
  } catch (e) {
    if ((e as { type?: string }).type === "left") status("");
    else status(mpErr(e), true);
  }
  cancelJoin = () => {};
  room.joining = room.atDoor = false;
  return true;
}
/** stop waiting at the door */
export const leaveQueue = () => cancelJoin();
let cancelJoin = () => {};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function guestData(d: any) {
  const mp = room.mp!;
  if (d.t === "puzzle") loadPuzzle(d);
  else if (d.t === "players" && Array.isArray(d.players)) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mp.players = d.players.slice(0, MP_MAX).map((p: any) => ({
      id: String(p.id),
      name: validName(p.name) ? p.name : "Player",
      color: MP_COL.includes(p.color) ? p.color : "#ffffff",
      score: +p.score || 0,
      fin: p.fin == null ? null : +p.fin,
      team: p.team === "B" ? "B" : "A",
    }));
    mp.tp = d.tp && typeof d.tp === "object" ? { A: +d.tp.A || 0, B: +d.tp.B || 0 } : null;
  } else if (d.t === "teamdone") onTeamDone(d);
  else if (d.t === "results") showResults(d.r);
  else if (d.t === "round") {
    ui.resOpen = false;
    setTimeout(() => {
      const me = mpMe();
      if (me) toast(`New round! You're on ${TEAMS[me.team].icon} ${TEAMS[me.team].name}`);
    }, 400);
  } else if (d.t === "found" && d.k === mp.k && mp.mode !== "race") {
    const p = game.placed.find(x => x.w === d.w);
    if (!p) return;
    if (MP_COL.includes(d.color)) p.color = d.color;
    const by = mpPl(d.by);
    markFound(p.w, { by: by && by.id !== mp.me ? by.name : undefined, quiet: !by || by.id === mp.me });
    setDirty();
  } else if (d.t === "emo") showEmo(d);
  else if (d.t === "finish") onFinish(d);
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function loadPuzzle(d: any) {
  const p = d.p;
  if (!p || !Array.isArray(p.grid) || !Array.isArray(p.placed) || !(p.N >= 5 && p.N <= 30) || p.grid.length !== p.N)
    return;
  const grid: string[][] = p.grid.map((r: unknown[]) =>
    Array.from({ length: p.N }, (_, c) => String((r || [])[c] || "A").slice(0, 1)),
  );
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const placed: Placed[] = p.placed.slice(0, 60).map((x: any) => ({
    show: String(x.show).slice(0, 30),
    w: norm(String(x.w)),
    cells: (x.cells || []).map(Number).filter((c: number) => c >= 0 && c < p.N * p.N),
    color: MP_COL.concat(COLORS).includes(x.color) ? x.color : COLORS[0],
  }));
  const I = p.info || {};
  const facts: Record<string, string> = {};
  for (const k in I.facts || {}) facts[norm(k)] = String(I.facts[k]).slice(0, 600);
  const info: Info = {
    summary: String(I.summary || "").slice(0, 1500),
    facts,
    url: safeUrl(I.url),
    thumb: safeUrl(I.thumb),
  };
  room.mp!.k = d.k;
  loadShared(
    {
      title: String(p.title || "").slice(0, 120),
      info,
      grid,
      N: p.N,
      count: +p.count || placed.length,
      placed,
      found: Array.isArray(d.found) ? d.found : [],
    },
    c => !!c && MP_COL.includes(c),
  );
  toast(
    `${validName(d.host) ? d.host : "The host"} started ${room.mp!.mode === "race" ? "a race" : "a puzzle"}: ${game.title}`,
  );
}
