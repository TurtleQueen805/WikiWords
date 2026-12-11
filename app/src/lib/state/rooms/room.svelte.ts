/* The room state the screens read, plus small helpers. */
import type { PeerError } from "../../rooms/connection";
import { store } from "../../util";
import { MP_MAX, type Door, type Emo, type Mode, type Mp, type Results } from "./model";
import { cleanReal, funName, rndName } from "./names";

let savedNick = store.get("wikiwords-nick");
if (!funName(savedNick)) savedNick = rndName();

export const room = $state({
  mp: null as Mp | null,
  /** host choices on the Play together screen */
  mode: "coop" as Mode,
  names: "fun" as "fun" | "real",
  door: "ask" as Door,
  nick: savedNick!,
  real: store.get("wikiwords-real") || "",
  joinCode: "",
  status: "",
  statusErr: false,
  hosting: false,
  joining: false,
  /** joining, and waiting for the host to let you in */
  atDoor: false,
  results: null as Results | null,
  emos: [] as Emo[],
  emoWait: false,
});

// names other players may show: fun names always, typed names only in rooms that allow them
export const validName = (n: unknown) =>
  funName(n) || (!!room.mp && room.mp.names === "real" && !!cleanReal(n) && cleanReal(n) === n);
export const mpMe = () => room.mp && room.mp.players.find(p => p.id === room.mp!.me);
export const mpPl = (id: string) => room.mp && room.mp.players.find(p => p.id === id);
export const isGuest = () => !!room.mp && room.mp.role === "guest";

export function status(t: string, err = false) {
  room.status = t;
  room.statusErr = err;
}
export const mpErr = (e: unknown) => {
  const t = (e as PeerError | undefined)?.type;
  return t === "peer-unavailable"
    ? "No room with that code. Check the letters with your friend."
    : t === "full"
      ? `That room is full (${MP_MAX} players max).`
      : t === "denied"
        ? "The host didn't let you in this time."
        : t === "closed"
          ? "The room closed before you got in."
          : t === "busy"
            ? "Lots of rooms being made from your network right now. Wait a minute and try again."
            : "Couldn't reach the game server. Check your internet, or open /test on this site to check your network.";
};
