<!-- Picks the effect played when a word is found. On phones the select covers the whole tile. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { bp, c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    row: {
      display: "flex",
      alignItems: "center",
      gap: { default: 8, [bp.mobile]: 3 },
      height: { default: 44, [bp.mobile]: 58 },
      paddingBlock: 0,
      paddingLeft: { default: 14, [bp.mobile]: 2 },
      paddingRight: { default: 6, [bp.mobile]: 2 },
      borderRadius: 14,
      flexDirection: { default: "row", [bp.mobile]: "column" },
      justifyContent: { default: "flex-start", [bp.mobile]: "center" },
      fontSize: { default: "inherit", [bp.mobile]: 12 },
      fontWeight: { default: 800, [bp.mobile]: 700 },
      backgroundColor: c.panel,
      borderWidth: 1.5,
      borderStyle: "solid",
      borderColor: c.line,
      cursor: "pointer",
      position: "relative",
    },
    select: {
      height: { default: 32, [bp.mobile]: "100%" },
      borderRadius: 10,
      borderWidth: 1.5,
      borderStyle: "solid",
      borderColor: c.line,
      backgroundColor: c.chip,
      color: c.text,
      font: "inherit",
      fontWeight: 700,
      fontSize: 14,
      paddingInline: 8,
      cursor: "pointer",
      outline: { default: null, ":focus-visible": `3px solid ${c.accent}` },
      outlineOffset: 1,
      position: { default: "static", [bp.mobile]: "absolute" },
      inset: { default: "auto", [bp.mobile]: 0 },
      width: { default: "auto", [bp.mobile]: "100%" },
      opacity: { default: 1, [bp.mobile]: 0 },
      marginBlock: 0,
      marginRight: 0,
      marginLeft: { default: "auto", [bp.mobile]: 0 },
    },
    option: { color: c.ink, backgroundColor: "#fff" },
  });
</script>

<script lang="ts">
  import { setDirty } from "../../board/engine";
  import { EFFECTS, type Effect } from "../../constants";
  import { prefs, setEffect } from "../../state/prefs.svelte";
  import Icon from "../ui/Icon.svelte";
  import { tile } from "./tile";

  function pick(e: Event & { currentTarget: HTMLSelectElement }) {
    setEffect(e.currentTarget.value as Effect);
    setDirty();
  }
</script>

<label {...stylex.attrs(s.row, tile.wide)}>
  <Icon name="sparkle" xstyle={tile.ico} /><span>Effects</span>
  <select id="fxSel" aria-label="Effect style" value={prefs.effect} onchange={pick} {...stylex.attrs(s.select)}>
    {#each Object.entries(EFFECTS) as [k, v] (k)}<option value={k} {...stylex.attrs(s.option)}>{v}</option>{/each}
  </select>
</label>
