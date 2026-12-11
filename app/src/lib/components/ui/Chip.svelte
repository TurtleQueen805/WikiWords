<!-- A rounded chip button (sample topics, starters). -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";

  const s = stylex.create({
    chip: {
      height: 38,
      paddingInline: 14,
      borderRadius: 99,
      backgroundColor: { default: "rgba(255,255,255,.1)", ":hover": "rgba(255,255,255,.18)" },
      borderWidth: 1.5,
      borderStyle: "solid",
      borderColor: "rgba(255,255,255,.18)",
      fontWeight: 600,
      fontSize: 14,
    },
    dashed: { borderStyle: "dashed" },
  });
</script>

<script lang="ts">
  import type { StyleXStyles } from "@stylexjs/stylex";
  import type { Snippet } from "svelte";

  let {
    onclick,
    dashed = false,
    xstyle,
    children,
  }: { onclick: () => void; dashed?: boolean; xstyle?: StyleXStyles; children: Snippet } = $props();
</script>

<button type="button" {onclick} {...stylex.attrs(s.chip, dashed && s.dashed, xstyle)}>{@render children()}</button>
