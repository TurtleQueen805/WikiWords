<!-- The app's button: plain (glass), go (accent), pink. `icon` makes it a square icon button. -->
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
      paddingBlock: 0,
      paddingInline: 16,
      borderRadius: 14,
      fontWeight: 800,
      whiteSpace: "nowrap",
      backgroundColor: c.panel,
      borderWidth: 1.5,
      borderStyle: "solid",
      borderColor: c.line,
      transition: "transform .12s, filter .12s",
      cursor: { default: "pointer", ":disabled": "default" },
      filter: { default: null, ":hover": "brightness(1.15)" },
      transform: { default: null, ":active": "translateY(2px)" },
      opacity: { default: null, ":disabled": 0.45 },
    },
    go: {
      backgroundColor: c.accent,
      color: c.onAccent,
      borderColor: c.accent,
      boxShadow: { default: "0 4px 0 var(--go-shadow, #c99a00)", ":active": "0 1px 0 var(--go-shadow, #c99a00)" },
    },
    pink: { backgroundColor: c.pink, borderColor: c.pink, boxShadow: "0 4px 0 #b8246e" },
    icon: { width: 44, paddingInline: 0, fontSize: 19 },
  });
</script>

<script lang="ts">
  import type { StyleXStyles } from "@stylexjs/stylex";
  import type { Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";

  type Props = Omit<HTMLButtonAttributes, "class" | "style"> & {
    variant?: "plain" | "go" | "pink";
    icon?: boolean;
    xstyle?: StyleXStyles;
    el?: HTMLButtonElement;
    children: Snippet;
  };
  let {
    variant = "plain",
    icon = false,
    xstyle,
    el = $bindable(),
    children,
    type = "button",
    ...rest
  }: Props = $props();
</script>

<button
  bind:this={el}
  {type}
  {...rest}
  {...stylex.attrs(s.base, variant === "go" && s.go, variant === "pink" && s.pink, icon && s.icon, xstyle)}
>
  {@render children()}
</button>
