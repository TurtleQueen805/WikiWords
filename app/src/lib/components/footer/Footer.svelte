<!-- The footer: credits and the build version. On phones it docks at the bottom and also holds
     the word sheet and the action tiles, as one bottom panel. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { bp, c } from "../../styles/tokens.stylex";

  const sheet = "var(--th-foot, color-mix(in srgb, var(--bg) 55%, transparent))";
  const s = stylex.create({
    foot: {
      position: "relative",
      zIndex: 1,
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "center",
      rowGap: "4px",
      columnGap: "14px",
      paddingTop: 6,
      paddingInline: 12,
      paddingBottom: { default: 8, [bp.standalone]: "calc(6px + env(safe-area-inset-bottom))" },
      fontSize: 12.5,
      color: c.mute,
      textAlign: "center",
      backgroundColor: c.glass,
      backdropFilter: "blur(12px) saturate(1.2)",
      WebkitBackdropFilter: "blur(12px) saturate(1.2)",
    },
    themed: { backgroundColor: c.footBg, color: c.footText },
    docked: {
      fontSize: 10.5,
      lineHeight: 1.35,
      paddingTop: 8,
      paddingInline: 10,
      paddingBottom: 6,
      rowGap: "1px",
      columnGap: "8px",
      backgroundImage: `linear-gradient(${sheet}, ${sheet})`,
      backgroundColor: c.glass,
      backdropFilter: "blur(22px) saturate(1.3)",
      WebkitBackdropFilter: "blur(22px) saturate(1.3)",
    },
    ver: { opacity: 0.6 },
    hidden: { display: "none" },
  });
</script>

<script lang="ts">
  import { watchLayout } from "../../board/engine";
  import { version } from "../../state/offline.svelte";
  import { theme } from "../../state/theme.svelte";
  import { ui } from "../../state/ui.svelte";
  import ActionBar from "../actions/ActionBar.svelte";
  import WordsCard from "../words/WordsCard.svelte";
  import Credits from "./Credits.svelte";

  let el: HTMLElement;
  $effect(() => watchLayout(el));
  const themed = $derived(!!theme.active);
</script>

<footer
  bind:this={el}
  data-foot
  {...stylex.attrs(s.foot, themed && s.themed, ui.mobile && s.docked, ui.big && s.hidden)}
>
  {#if ui.mobile}<WordsCard /><ActionBar docked />{/if}
  <Credits {themed} />
  {#if !ui.mobile && version.label}<span id="ver" {...stylex.attrs(s.ver)}>{version.label}</span>{/if}
</footer>
