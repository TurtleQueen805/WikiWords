/* Room constants and the shapes of rooms, players and results. */
import { type SvelteMap, type SvelteSet } from "svelte/reactivity";
import { type Conn, type Peer } from "../../rooms/connection";

export const MP_EMO = ["👋", "🎉", "😮", "😂", "🔥", "🐢"];
export const MP_COL = [
  "#ff4fa3",
  "#3de0ff",
  "#8cf56b",
  "#ffd23f",
  "#b98cff",
  "#ff8a3d",
  "#4dffc3",
  "#ff6b6b",
  "#7aa2ff",
  "#f9a8ff",
  "#c6ff4d",
  "#ffb84d",
  "#4dd2ff",
  "#ff4dd8",
  "#a0ffa0",
  "#ffe38a",
  "#9d8cff",
  "#ff9e9e",
  "#5effe0",
  "#e0a0ff",
];
export type TeamId = "A" | "B";
export const TEAMS: Record<TeamId, { name: string; icon: string; color: string }> = {
  A: { name: "Team Comet", icon: "☄️", color: "#3de0ff" },
  B: { name: "Team Nova", icon: "✨", color: "#ff4fa3" },
};
export const MP_MAX = 20,
  MP_CHIPS = 6;
export const MP_LET = "BCDFGHJKLMNPQRSTVWXZ"; // no vowels, so codes can't spell words

export type Mode = "coop" | "race" | "battle";
export type Player = {
  id: string;
  name: string;
  color: string;
  score: number;
  fin: number | null;
  team: TeamId;
  got?: SvelteSet<string>;
  hits?: number;
  miss?: number;
  place?: number;
};
type TeamFinds = { found: SvelteMap<string, string>; done: number | null };
export type Mp = {
  role: "host" | "guest";
  mode: Mode;
  names: "fun" | "real";
  code: string;
  peer: Peer;
  me: string;
  k: number;
  players: Player[];
  // host only
  seq?: number;
  by?: Record<string, string>;
  conns?: Map<string, { conn: Conn; id: string }>;
  lastEmo?: Record<string, number>;
  tf?: Record<TeamId, TeamFinds>;
  t0?: number;
  roundOn?: boolean;
  // team progress (host computes, guests receive)
  tp?: Record<TeamId, number> | null;
  // guest only
  conn?: Conn;
};
type TeamResult = {
  n: number;
  finds: number;
  total: number;
  fpm: number;
  acc: number;
  tries: number;
  time: number | null;
  mvp: string;
  mvpN: number;
};
export type Results = {
  teams: Record<TeamId, TeamResult>;
  wins: Record<"fpm" | "acc" | "speed", TeamId | "tie">;
  winner: TeamId | "tie";
};
export type Emo = { key: number; name: string; color: string; e: string };
