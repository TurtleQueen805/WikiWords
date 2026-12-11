/* Play together: private rooms on this site's server.
   The host's browser keeps the game. Friends join with a 6-letter code, and the server passes messages
   between the host and the guests (the host relays, so each guest only talks to the host).
   Kid-safe by design: no chat, no public room list, nothing stored anywhere, and a bouncer: unless
   the host turns it off, each guest waits until the host lets them in. Names come from fun-name
   lists unless the host turns on typed names (for team meetings).
   The pieces live in ./rooms; this file is the one the rest of the app imports. */
export { cleanReal } from "./rooms/names";
export * from "./rooms/model";
export * from "./rooms/room.svelte";
export { answerDoor, hostRoom, mpPuzzle, teamProg } from "./rooms/host.svelte";
export { endRound } from "./rooms/battle.svelte";
export { joinRoom, leaveQueue } from "./rooms/guest.svelte";
export * from "./rooms/play.svelte";
