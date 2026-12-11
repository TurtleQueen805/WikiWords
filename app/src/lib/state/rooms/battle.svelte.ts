/* Team battle: two random, even teams; each team shares its own finds; scores at the end. */
import type { Placed } from "../../types";
import { fmt } from "../../util";
import { confetti } from "../confetti.svelte";
import { game, markFound } from "../game.svelte";
import { toast, ui } from "../ui.svelte";
import { bcastPlayers, sendAll } from "./host.svelte";
import { TEAMS, type Player, type Results, type TeamId } from "./model";
import { mpMe, mpPl, room } from "./room.svelte";

/* ----- team battle: two random, even teams; each team shares its own finds ----- */
export function splitTeams() {
  const ps = [...room.mp!.players];
  for (let i = ps.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [ps[i], ps[j]] = [ps[j], ps[i]];
  }
  const first: TeamId = Math.random() < 0.5 ? "A" : "B",
    other: TeamId = first === "A" ? "B" : "A";
  ps.forEach((p, i) => (p.team = i % 2 ? other : first));
}
function sendTeam(team: TeamId, m: unknown) {
  const mp = room.mp!;
  for (const [, c] of mp.conns!) {
    const pl = mpPl(c.id);
    if (pl && pl.team === team && c.conn.open) c.conn.send(m);
  }
}
// host: someone (maybe the host) found word p for their team
export function battleFind(pl: Player, p: Placed, local = false) {
  const mp = room.mp!;
  const tf = mp.tf![pl.team];
  pl.hits!++;
  if (!tf.found.has(p.w)) {
    tf.found.set(p.w, pl.id);
    pl.score++;
    if (!local && pl.team === mpMe()!.team) markFound(p.w, { color: pl.color, by: pl.name });
  }
  const by = tf.found.get(p.w)!;
  sendTeam(pl.team, { t: "found", k: mp.k, w: p.w, color: (mpPl(by) || pl).color, by });
  if (tf.found.size >= game.placed.length && !tf.done) {
    tf.done = Date.now();
    const m = { t: "teamdone", team: pl.team, time: (tf.done - mp.t0!) / 1000 };
    sendAll(m);
    onTeamDone(m);
    if (mp.tf!.A.done && mp.tf!.B.done) setTimeout(endRound, 1200);
  }
  bcastPlayers();
}
export function onTeamDone(d: { team: string; time: number }) {
  const T = TEAMS[d.team as TeamId];
  if (!T) return;
  toast(`${T.icon} ${T.name} found every word in ${fmt(+d.time || 0)}!`);
}
export function endRound() {
  const mp = room.mp;
  if (!mp || mp.role !== "host" || mp.mode !== "battle" || !mp.roundOn) return;
  mp.roundOn = false;
  const now = Date.now(),
    r = { teams: {}, wins: {} } as Results;
  for (const t of ["A", "B"] as TeamId[]) {
    const ms = mp.players.filter(p => p.team === t),
      tf = mp.tf![t],
      end = tf.done || now,
      mins = Math.max(1 / 60, (end - mp.t0!) / 60000);
    const hits = ms.reduce((a, p) => a + (p.hits || 0), 0),
      tries = hits + ms.reduce((a, p) => a + (p.miss || 0), 0),
      mvp = [...ms].sort((a, b) => b.score - a.score)[0];
    r.teams[t] = {
      n: ms.length,
      finds: tf.found.size,
      total: game.placed.length,
      fpm: ms.length ? tf.found.size / mins / ms.length : 0,
      acc: tries ? hits / tries : 0,
      tries,
      time: tf.done ? (tf.done - mp.t0!) / 1000 : null,
      mvp: mvp && mvp.score ? mvp.name : "",
      mvpN: mvp ? mvp.score : 0,
    };
  }
  const A = r.teams.A,
    B = r.teams.B,
    cmp = (a: number, b: number, lowWins = false): TeamId | "tie" =>
      Math.abs(a - b) < 1e-9 ? "tie" : (lowWins ? a < b : a > b) ? "A" : "B";
  r.wins.fpm = cmp(+A.fpm.toFixed(2), +B.fpm.toFixed(2));
  r.wins.acc = cmp(Math.round(A.acc * 100), Math.round(B.acc * 100));
  r.wins.speed =
    A.time == null && B.time == null
      ? "tie"
      : A.time == null
        ? "B"
        : B.time == null
          ? "A"
          : cmp(Math.round(A.time), Math.round(B.time), true);
  const wA = Object.values(r.wins).filter(x => x === "A").length,
    wB = Object.values(r.wins).filter(x => x === "B").length;
  r.winner = wA > wB ? "A" : wB > wA ? "B" : "tie";
  sendAll({ t: "results", r });
  showResults(r);
}
export function showResults(r: Results) {
  if (!r || !r.teams || !r.teams.A || !r.teams.B) return;
  room.results = r;
  ui.winOpen = false;
  ui.resOpen = true;
  confetti();
}
