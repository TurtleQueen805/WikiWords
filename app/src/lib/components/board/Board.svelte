<!-- The board area: an invisible square where the canvas draws the grid, the pause cover and the zoom bar.
     The letters themselves are drawn on the page-wide canvas (BoardCanvas). -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { bp } from "../../styles/tokens.stylex";

  const s = stylex.create({
    board: {
      containerType: "size",
      display: "grid",
      placeItems: "center",
      minHeight: 0,
      position: "relative",
      touchAction: "none",
      paddingTop: 0,
      paddingLeft: 0,
      paddingRight: { default: 52, [bp.mobile]: 0 },
      paddingBottom: { default: 0, [bp.mobile]: 48 },
    },
    wrap: { position: "relative", width: "100cqmin", height: "100cqmin" },
    grid: { position: "absolute", inset: 0, userSelect: "none", WebkitUserSelect: "none", touchAction: "none" },
  });
</script>

<script lang="ts">
  import { untrack } from "svelte";
  import { attachBoard } from "../../board/engine";
  import { play } from "../../state/game.svelte";
  import PauseCover from "./PauseCover.svelte";
  import ZoomBar from "./ZoomBar.svelte";

  // attach once: the first layout reads the grid size, which must not re-attach the board on every new puzzle
  const attach = (board: HTMLElement) => untrack(() => attachBoard(board.firstElementChild as HTMLElement, board));
</script>

<div {@attach attach} data-surface {...stylex.attrs(s.board)}>
  <div id="gridwrap" data-surface {...stylex.attrs(s.wrap)}>
    {#if play.cover}<PauseCover />{/if}
    <div
      id="grid"
      data-surface
      role="application"
      aria-label="Letter grid. Drag from the first letter of a word to the last."
      {...stylex.attrs(s.grid)}
    ></div>
  </div>
  <ZoomBar />
</div>
