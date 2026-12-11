<!-- A player in the side card: colour dot, team, name and score. Your own chip is outlined. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { bp, c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    chip: {
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
      paddingBlock: { default: 4, [bp.mobile]: 3 },
      paddingInline: { default: 10, [bp.mobile]: 8 },
      borderRadius: 99,
      backgroundColor: c.chip,
      fontWeight: 800,
      fontSize: { default: 13, [bp.mobile]: 12 },
    },
    big: { fontSize: 16, paddingBlock: 6, paddingInline: 12 },
    me: (pc: string) => ({ outline: `2px solid ${pc}` }),
    score: { fontVariantNumeric: "tabular-nums", opacity: 0.85 },
    em: { fontStyle: "normal" },
  });
</script>

<script lang="ts">
  import type { Player } from "../../state/rooms.svelte";
  import { ui } from "../../state/ui.svelte";
  import { dot } from "./dot";
  import { teamBadge } from "./players";

  let { p, me }: { p: Player; me: boolean } = $props();
  const team = $derived(teamBadge(p));
</script>

<li {...stylex.attrs(s.chip, ui.big && s.big, me && s.me(p.color))}>
  <i {...stylex.attrs(dot.dot, dot.color(p.color))}></i>
  {#if team}<em title={team.name} {...stylex.attrs(s.em)}>{team.icon}</em>{/if}
  {p.name}{me ? " (you)" : ""}
  <span {...stylex.attrs(s.score)}>{p.fin != null ? "🏁 " : ""}{p.score}</span>
</li>
