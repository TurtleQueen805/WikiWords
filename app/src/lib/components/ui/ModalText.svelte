<!-- A paragraph in a dialog (quiet colour). -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({ p: { marginTop: 6, marginBottom: 16, marginInline: 0, color: c.mute } });
</script>

<script lang="ts">
  import type { StyleXStyles } from "@stylexjs/stylex";
  import type { Snippet } from "svelte";

  let { id, xstyle, children }: { id?: string; xstyle?: StyleXStyles; children: Snippet } = $props();
</script>

<p {id} {...stylex.attrs(s.p, xstyle)}>{@render children()}</p>
