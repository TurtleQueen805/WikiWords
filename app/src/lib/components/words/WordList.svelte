<!-- The words to find, as chips. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";

  const s = stylex.create({
    wl: {
      listStyle: "none",
      margin: 0,
      padding: 0,
      display: "flex",
      flexWrap: "wrap",
      gap: 7,
      alignContent: "flex-start",
      overflow: "auto",
      minHeight: 0,
    },
    dock: {
      maxHeight: "none",
      flex: 1,
      flexWrap: "nowrap",
      overflowX: "auto",
      overflowY: "hidden",
      gap: 8,
      paddingTop: 2,
      paddingBottom: 6,
      paddingInline: 0,
      scrollbarWidth: "none",
      touchAction: "pan-x",
      alignItems: "flex-start",
      "::-webkit-scrollbar": { display: "none" },
    },
    open: { flexWrap: "wrap", overflowX: "hidden", overflowY: "auto", touchAction: "pan-y", gap: 9 },
    big: { maxHeight: "26dvh" },
  });
</script>

<script lang="ts">
  import { game } from "../../state/game.svelte";
  import { specialWords } from "../../state/pictures.svelte";
  import { pc } from "../../state/theme.svelte";
  import { ui } from "../../state/ui.svelte";
  import WordChip from "./WordChip.svelte";

  let { el = $bindable() }: { el?: HTMLUListElement } = $props();
  const special = $derived(specialWords());
  const dock = $derived(ui.mobile);
</script>

<ul id="wl" bind:this={el} {...stylex.attrs(s.wl, dock && s.dock, dock && ui.sheetOpen && s.open, ui.big && s.big)}>
  {#each game.placed as p (p.w)}
    <WordChip
      show={p.show}
      color={pc(p)}
      done={game.found.includes(p.w)}
      special={special.has(p.w)}
      {dock}
      open={ui.sheetOpen}
    />
  {/each}
</ul>
