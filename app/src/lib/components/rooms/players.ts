/* What the room screens show about players and modes. */
import { room, TEAMS, type Mode, type Player } from "../../state/rooms.svelte";

export const MODE_NAME: Record<Mode, string> = { coop: "🤝 Co-op", race: "🏁 Race", battle: "⚔️ Teams" };

export const MODE_ABOUT: Record<Mode, string> = {
  race: "🏁 Race: everyone gets the same grid. First to find every word wins.",
  battle:
    "⚔️ Team battle: each round splits the room randomly into two even teams. Teammates share their finds. Teams are scored on finds per minute, accuracy and speed.",
  coop: "🤝 Co-op: one shared grid. Each word you find lights up in your color.",
};

export const FRESH_LABEL: Record<Mode, string> = {
  race: "🏁 Start the race",
  battle: "⚔️ Start a round (new teams)",
  coop: "🔁 New grid for everyone",
};

/** teams together in battles, then most finds first, you first among ties */
export function sortedPlayers(): Player[] {
  const mp = room.mp;
  if (!mp) return [];
  return [...mp.players].sort(
    (a, b) =>
      (mp.mode === "battle" ? a.team.localeCompare(b.team) : 0) ||
      b.score - a.score ||
      (a.id === mp.me ? -1 : b.id === mp.me ? 1 : 0),
  );
}

/** the team badge shown next to a name in battles */
export const teamBadge = (p: Player) => (room.mp?.mode === "battle" && TEAMS[p.team] ? TEAMS[p.team] : null);
