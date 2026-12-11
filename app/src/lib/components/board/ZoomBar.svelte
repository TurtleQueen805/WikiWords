<!-- Zoom out, level (tap to fit), zoom in, fit. Beside the grid on wide screens, under it on phones. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { bp, c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    bar: {
      position: "absolute",
      right: { default: 0, [bp.mobile]: "auto" },
      left: { default: null, [bp.mobile]: "50%" },
      bottom: { default: 4, [bp.mobile]: 0 },
      transform: { default: null, [bp.mobile]: "translateX(-50%)" },
      zIndex: 3,
      display: "flex",
      flexDirection: { default: "column", [bp.mobile]: "row" },
      alignItems: "center",
      gap: { default: 2, [bp.mobile]: 4 },
      paddingBlock: { default: 4, [bp.mobile]: 2 },
      paddingInline: 4,
      borderRadius: 999,
      backgroundColor: c.panel,
      borderWidth: 1.5,
      borderStyle: "solid",
      borderColor: c.line,
      backdropFilter: "blur(8px)",
      WebkitBackdropFilter: "blur(8px)",
    },
    btn: {
      width: { default: 38, [bp.mobile]: 42 },
      height: { default: 38, [bp.mobile]: 40 },
      borderWidth: 0,
      borderRadius: "50%",
      color: c.text,
      backgroundColor: { default: "transparent", ":hover:not(:disabled)": c.line },
      display: "grid",
      placeItems: "center",
      cursor: { default: "pointer", ":disabled": "default" },
      opacity: { default: null, ":disabled": 0.35 },
      fontFamily: '"Rubik Variable", Rubik, system-ui, sans-serif',
      fontWeight: "800",
      fontSize: "13px",
      lineHeight: "1",
      padding: 0,
      touchAction: "manipulation",
    },
    lvl: {
      height: { default: 24, [bp.mobile]: 40 },
      width: { default: 38, [bp.mobile]: 46 },
      fontSize: 12,
      opacity: 0.85,
    },
  });
</script>

<script lang="ts">
  import { zoomBar, zoomFit, zoomIn, zoomOut } from "../../board/engine";
  import Icon from "../ui/Icon.svelte";
</script>

<div id="zoombar" role="group" aria-label="Zoom" {...stylex.attrs(s.bar)}>
  <button
    id="zOut"
    type="button"
    aria-label="Zoom out"
    title="Zoom out (−)"
    disabled={!zoomBar.canOut}
    onclick={zoomOut}
    {...stylex.attrs(s.btn)}
  >
    <Icon name="minus" />
  </button>
  <button
    id="zLvl"
    type="button"
    aria-label="Fit board"
    title="Fit board (0)"
    onclick={zoomFit}
    {...stylex.attrs(s.btn, s.lvl)}
  >
    {zoomBar.level}
  </button>
  <button
    id="zIn"
    type="button"
    aria-label="Zoom in"
    title="Zoom in (+)"
    disabled={!zoomBar.canIn}
    onclick={zoomIn}
    {...stylex.attrs(s.btn)}
  >
    <Icon name="plus" />
  </button>
  {#if !zoomBar.home}
    <button
      id="zFit"
      type="button"
      aria-label="Fit board"
      title="Fit board (0)"
      onclick={zoomFit}
      {...stylex.attrs(s.btn)}
    >
      <Icon name="fit" />
    </button>
  {/if}
</div>
