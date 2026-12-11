<!-- A small upper-case section label in a dialog. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    lab: {
      fontSize: 12,
      letterSpacing: 1.5,
      textTransform: "uppercase",
      color: c.mute,
      fontWeight: 800,
      marginTop: 18,
      marginBottom: 8,
    },
  });
</script>

<script lang="ts">
  import type { StyleXStyles } from "@stylexjs/stylex";
  import type { Snippet } from "svelte";

  let { xstyle, children }: { xstyle?: StyleXStyles; children: Snippet } = $props();
</script>

<div {...stylex.attrs(s.lab, xstyle)}>{@render children()}</div>
