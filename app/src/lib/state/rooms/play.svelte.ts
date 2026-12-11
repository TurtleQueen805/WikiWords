/* Things hosts and guests both do: colours, finds, emoji, leaving, sharing. */
import { layoutBoard } from "../../board/engine";
import type { Placed } from "../../types";
import { fmt, store } from "../../util";
import { build, game, render, resetColors, swirl, win } from "../game.svelte";
import { toast, ui } from "../ui.svelte";
import { battleFind } from "./battle.svelte";
import { bcastPlayers, hostEmo, hostFinish, sendAll } from "./host.svelte";
import { CODE_LEN, MP_EMO } from "./model";
import { cleanReal, rndName } from "./names";
import { isGuest, mpMe, mpPl, room, status } from "./room.svelte";

/* ----- both ----- */
/** highlight colour for your own finds in a room */
export const mpColor = () => {
  const mp = room.mp,
    me = mpMe();
  return mp && mp.mode !== "race" && me ? me.color : undefined;
};
/** a selection that isn't a word (counts against accuracy in team battle) */
export function mpMiss() {
  const mp = room.mp;
  if (!mp || mp.mode !== "battle") return;
  if (mp.role === "host") {
    if (mp.roundOn) mpMe()!.miss!++;
  } else mp.conn!.send({ t: "miss", k: mp.k });
}
/** right after you find a word */
export function mpLocalFindHook(p: Placed) {
  const mp = room.mp;
  if (!mp) return;
  const me = mpMe()!;
  if (mp.role === "host" && mp.mode === "battle") {
    if (mp.roundOn) battleFind(me, p, true);
    return;
  }
  if (mp.role === "host") {
    if (mp.mode === "race") {
      me.got!.add(p.w);
      me.score = me.got!.size;
    } else {
      mp.by![p.w] = "h";
      p.color = me.color;
      me.score++;
      sendAll({ t: "found", k: mp.k, w: p.w, color: p.color, by: "h" });
    }
    bcastPlayers();
  } else {
    if (mp.mode !== "race" && me) p.color = me.color;
    mp.conn!.send({ t: "find", k: mp.k, w: p.w });
  }
}
/** extra line for the win screen */
export function mpWinNote() {
  const mp = room.mp;
  if (!mp) return "";
  const next = isGuest() ? " · the host picks what's next" : "";
  if (mp.mode === "battle") return " · scores appear when the other team finishes or the host ends the round";
  if (mp.mode === "race") {
    if (mp.role === "host") hostFinish(mpMe()!, game.elapsed);
    else mp.conn!.send({ t: "fin", k: mp.k, time: game.elapsed });
    return next;
  }
  const top = [...mp.players].sort((a, b) => b.score - a.score)[0];
  return (mp.players.length > 1 && top ? ` · teamwork! Most finds: ${top.name} (${top.score})` : "") + next;
}
export function onFinish(d: { id: string; place: number; time: number }) {
  const mp = room.mp!;
  const pl = mpPl(d.id);
  const name = pl ? pl.name : "Someone",
    medal = ["🥇", "🥈", "🥉"][d.place - 1] || "🏁";
  if (d.id === mp.me) {
    win.title = d.place === 1 ? ["You ", "won!"] : ["You came ", `#${+d.place}`];
    win.sub += ` · ${medal} place ${+d.place} of ${mp.players.length}`;
  } else toast(`${medal} ${name} finished${d.place === 1 ? " first" : ` #${+d.place}`} in ${fmt(+d.time || 0)}!`);
}
let emoKey = 0;
export function showEmo(d: { id: string; e: string }) {
  const mp = room.mp!;
  const pl = mpPl(d.id);
  if (!pl || !MP_EMO.includes(d.e)) return;
  const item = { key: ++emoKey, name: pl.id === mp.me ? "You" : pl.name, color: pl.color, e: d.e };
  room.emos = [...room.emos, item].slice(-4);
  setTimeout(() => (room.emos = room.emos.filter(x => x.key !== item.key)), 2700);
}
export function sendEmo(e: string) {
  const mp = room.mp;
  if (!mp || room.emoWait) return;
  if (mp.role === "host") hostEmo(mpMe()!, e);
  else mp.conn!.send({ t: "emo", e });
  room.emoWait = true;
  setTimeout(() => (room.emoWait = false), 1200);
}
export function mpEnd(msg?: string) {
  const m = room.mp;
  if (!m) return;
  room.mp = null;
  try {
    if (m.role === "host") {
      for (const [, c] of m.conns!) c.conn.close();
    } else m.conn!.close();
  } catch {
    /* closed */
  }
  setTimeout(() => {
    try {
      m.peer.destroy();
    } catch {
      /* gone */
    }
  }, 300);
  setBig(false);
  resetColors();
  room.emos = [];
  ui.resOpen = false;
  render();
  closeMp();
  if (msg) toast(msg);
}
export function setBig(on: boolean) {
  ui.big = on;
  setTimeout(layoutBoard, 50);
}
export function openMp() {
  status("");
  ui.mpOpen = true;
}
export function closeMp() {
  ui.mpOpen = false;
}
export function rerollNick() {
  let n;
  do n = rndName();
  while (n === room.nick);
  room.nick = n;
  store.set("wikiwords-nick", n);
}
export function setReal(v: string) {
  room.real = v;
  store.set("wikiwords-real", cleanReal(v));
}
/** host buttons */
export function freshGrid() {
  closeMp();
  ui.winOpen = false;
  swirl();
  build();
}
export function newRound() {
  ui.resOpen = false;
  swirl();
  build();
}
export async function shareInvite() {
  const mp = room.mp;
  if (!mp) return;
  const url = location.origin + location.pathname + "?room=" + mp.code;
  try {
    if (navigator.share && matchMedia("(pointer:coarse)").matches) {
      await navigator.share({ title: "Play WikiWords with me", text: `Join my WikiWords room: ${mp.code}`, url });
      return;
    }
    await navigator.clipboard.writeText(url);
    toast("Invite link copied 🔗");
  } catch (e) {
    if (e && (e as Error).name !== "AbortError") toast("Room code: " + mp.code);
  }
}
export function initRooms() {
  addEventListener("pagehide", () => {
    if (room.mp)
      try {
        room.mp.peer.destroy();
      } catch {
        /* gone */
      }
  });
  // an invite link (?room=CODE) opens the join screen with the code filled in
  const q = new URLSearchParams(location.search).get("room");
  if (q) {
    const c = q
      .toUpperCase()
      .replace(/[^A-Z]/g, "")
      .slice(0, CODE_LEN);
    history.replaceState(null, "", location.pathname);
    if (c.length === CODE_LEN)
      setTimeout(() => {
        ui.setupOpen = false;
        room.joinCode = c;
        openMp();
        status("Pick a name, then press Join.");
      }, 0);
  }
}
