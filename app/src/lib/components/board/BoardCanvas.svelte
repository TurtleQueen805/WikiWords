<!-- The full-page canvas: dot-matrix background and the letters (see lib/board). -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";

  const s = stylex.create({
    bg: { position: "fixed", inset: 0, width: "100vw", height: "100dvh", zIndex: 0, display: "block" },
  });
</script>

<script lang="ts">
  import { untrack } from "svelte";
  import { startBoard } from "../../board/engine";

  // start once: the engine reads game state as it draws, which must not restart it
  const start = (cv: HTMLCanvasElement) => untrack(() => startBoard(cv));
</script>

<canvas id="bg" {@attach start} data-surface aria-hidden="true" {...stylex.attrs(s.bg)}></canvas>
