/* The bouncer: in rooms that ask first, a guest waits at the door until the host lets them in.
   Someone waiting sees nothing of the room: no puzzle, no players. This file keeps the waiting
   list and picks names; host.svelte.ts decides who gets in. */
import type { Conn } from "../../rooms/connection";
import { type Waiting } from "./model";
import { cleanReal, funName, rndName } from "./names";
import { room } from "./room.svelte";

/** how many guests can wait at once; more are told the room is busy */
export const WAIT_MAX = 5;

/** The name a guest will get: their typed name in rooms that allow it, else a fun name, changed
    if someone in the room or at the door already has it. */
export function guestName(want: { name?: unknown; real?: unknown }): string {
  const mp = room.mp!;
  const used = (n: string) => mp.players.some(p => p.name === n) || (mp.waiting || []).some(w => w.name === n);
  let name: string =
    (mp.names === "real" && cleanReal(want.real)) || (funName(want.name) ? String(want.name) : rndName());
  if (!used(name)) return name;
  if (funName(name)) {
    do name = rndName();
    while (used(name));
    return name;
  }
  const base = name.slice(0, 13);
  let i = 2;
  while (used(base + " " + i)) i++;
  return base + " " + i;
}

export const isWaiting = (peer: string) => !!room.mp?.waiting?.some(w => w.peer === peer);

/** Put a guest at the door and tell them to wait. False when the door is too crowded. */
export function knock(conn: Conn, want: { name?: unknown; real?: unknown }): Waiting | null {
  const mp = room.mp!;
  mp.waiting ||= [];
  if (mp.waiting.length >= WAIT_MAX) return null;
  const w: Waiting = { peer: conn.peer, name: "", conn, want: { name: want.name, real: want.real } };
  w.name = guestName(want);
  mp.waiting.push(w);
  conn.send({ t: "wait" });
  return w;
}

/** take someone off the waiting list (let in, turned away, or they left) */
export function leaveDoor(peer: string): Waiting | undefined {
  const mp = room.mp;
  const w = mp?.waiting?.find(x => x.peer === peer);
  if (w) mp!.waiting = mp!.waiting!.filter(x => x !== w);
  return w;
}
