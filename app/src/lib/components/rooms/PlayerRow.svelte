<!-- A player in the room list: colour, team, name and finds. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    li: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      paddingBlock: 8,
      paddingInline: 12,
      borderRadius: 12,
      backgroundColor: "rgba(255,255,255,.07)",
      fontWeight: 700,
    },
    score: { marginLeft: "auto", color: c.mute, fontWeight: 600, fontSize: 13 },
    em: { fontStyle: "normal" },
  });
</script>

<script lang="ts">
  import type { Player } from "../../state/rooms.svelte";
  import { dot } from "./dot";
  import { teamBadge } from "./players";

  let { p, me }: { p: Player; me: boolean } = $props();
  const team = $derived(teamBadge(p));
</script>

<li {...stylex.attrs(s.li)}>
  <i {...stylex.attrs(dot.dot, dot.color(p.color))}></i>
  {#if team}<em title={team.name} {...stylex.attrs(s.em)}>{team.icon}</em>{/if}
  {p.name}{me ? " (you)" : ""}{p.id === "h" ? " · host" : ""}
  <span {...stylex.attrs(s.score)}>{p.fin != null ? "🏁 " : ""}{p.score} found</span>
</li>
