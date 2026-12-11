<!-- A line icon. Size and colour come from the parent through `xstyle`. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";

  const s = stylex.create({
    ico: {
      width: 20,
      height: 20,
      flex: "none",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 2.2,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      display: "block",
    },
  });
</script>

<script lang="ts">
  import type { StyleXStyles } from "@stylexjs/stylex";
  import { ICONS, type IconDef, type IconName } from "./icons";

  let { name, xstyle }: { name: IconName; xstyle?: StyleXStyles } = $props();
  const icon: IconDef = $derived(ICONS[name]);
</script>

<svg viewBox="0 0 24 24" aria-hidden="true" {...stylex.attrs(s.ico, xstyle)}>
  <path d={icon.d} fill={icon.fill ? "currentColor" : undefined} stroke-width={icon.width} />
  {#if icon.extra === "people"}
    <circle cx="9" cy="8" r="3.5" /><circle cx="17" cy="9" r="2.8" />
  {:else if icon.extra === "sun"}
    <circle cx="12" cy="12" r="4" />
  {:else if icon.extra === "eye"}
    <circle cx="12" cy="12" r="3" />
  {/if}
</svg>
