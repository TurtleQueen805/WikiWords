<!-- The full-page canvas: dot-matrix background and the letters (see lib/board). -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";

  const s = stylex.create({
    bg: { position: "fixed", inset: 0, width: "100vw", height: "100dvh", zIndex: 0, display: "block" },
  });
</script>

<script lang="ts">
  import { startBoard } from "../../board/engine";

  let cv: HTMLCanvasElement;
  $effect(() => startBoard(cv));
</script>

<canvas id="bg" bind:this={cv} data-surface aria-hidden="true" {...stylex.attrs(s.bg)}></canvas>
