<!-- A rounded stat pill (timer, words found). Renders a button when given onclick. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { bp, c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    pill: {
      display: "inline-flex",
      alignItems: "center",
      gap: { default: 6, [bp.small]: 4 },
      height: { default: 38, [bp.small]: 34 },
      paddingBlock: 0,
      paddingInline: { default: 12, [bp.small]: 9 },
      borderRadius: 99,
      backgroundColor: c.panel,
      borderWidth: 1.5,
      borderStyle: "solid",
      borderColor: c.line,
      fontWeight: 800,
      fontVariantNumeric: "tabular-nums",
      whiteSpace: "nowrap",
      fontSize: { default: null, [bp.small]: 14 },
    },
  });
</script>

<script lang="ts">
  import type { StyleXStyles } from "@stylexjs/stylex";
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";

  type Props = Omit<HTMLAttributes<HTMLElement>, "class" | "style"> & {
    xstyle?: StyleXStyles;
    onclick?: () => void;
    pressed?: boolean;
    children: Snippet;
  };
  let { xstyle, onclick, pressed, children, ...rest }: Props = $props();
</script>

{#if onclick}
  <button type="button" aria-pressed={pressed} {onclick} {...rest} {...stylex.attrs(s.pill, xstyle)}>
    {@render children()}
  </button>
{:else}
  <span {...rest} {...stylex.attrs(s.pill, xstyle)}>{@render children()}</span>
{/if}
