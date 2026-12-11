<!-- A link that looks like a go button (donate links). -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    base: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      height: 44,
      paddingInline: 16,
      borderRadius: 14,
      fontWeight: 800,
      whiteSpace: "nowrap",
      textDecoration: "none",
      backgroundColor: c.accent,
      color: c.ink,
      borderWidth: 1.5,
      borderStyle: "solid",
      borderColor: c.accent,
      boxShadow: "0 4px 0 #c99a00",
      filter: { default: null, ":hover": "brightness(1.15)" },
    },
  });
</script>

<script lang="ts">
  import type { StyleXStyles } from "@stylexjs/stylex";
  import type { Snippet } from "svelte";

  let {
    href,
    xstyle,
    onclick,
    children,
  }: { href: string; xstyle?: StyleXStyles; onclick?: () => void; children: Snippet } = $props();
</script>

<a {href} target="_blank" rel="noopener" {onclick} {...stylex.attrs(s.base, xstyle)}>{@render children()}</a>
