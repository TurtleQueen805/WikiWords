<!-- The middle of the page: facts, board and side column. Three columns on wide screens, two when the
     facts become a drawer, one on phones (and board + room on the big screen view). -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { bp, space } from "../../styles/tokens.stylex";

  const s = stylex.create({
    play: {
      position: "relative",
      zIndex: 1,
      display: "grid",
      minHeight: 0,
      gap: "clamp(10px, 2vw, 24px)",
      touchAction: "none",
      gridTemplateColumns: {
        default: "clamp(240px, 22vw, 330px) minmax(0, 1fr) clamp(220px, 20vw, 300px)",
        [bp.drawer]: "minmax(0, 1fr) clamp(220px, 28vw, 320px)",
        [bp.mobile]: "minmax(0, 1fr)",
      },
      gridTemplateRows: { default: null, [bp.mobile]: "minmax(0, 1fr) auto" },
      paddingTop: 0,
      paddingInline: space.gutter,
      paddingBottom: { default: space.gutter, [bp.mobile]: "calc(var(--peek) + 4px)" },
    },
    big: { gridTemplateColumns: "minmax(0, 1fr) clamp(300px, 30vw, 460px)" },
  });
</script>

<script lang="ts">
  import { ui } from "../../state/ui.svelte";
  import Board from "../board/Board.svelte";
  import FactsPanel from "../facts/FactsPanel.svelte";
  import SidePanel from "./SidePanel.svelte";
</script>

<main {...stylex.attrs(s.play, ui.big && s.big)}>
  {#if !ui.big}<FactsPanel />{/if}
  <Board />
  <SidePanel />
</main>
