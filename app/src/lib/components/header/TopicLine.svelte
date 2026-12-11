<!-- "Classic · 12 words · Volcano": in the header, or (phones) at the top of the open words sheet. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    line: { overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis", fontWeight: 800, color: c.mute },
    header: { flex: 1, fontSize: "clamp(14px, 1.8vw, 18px)" },
    sheet: { display: "block", flex: "none", fontSize: 14, marginTop: 2, marginBottom: 10, marginInline: 0 },
    themed: { color: c.headText },
    title: { color: c.text },
    titleThemed: { color: c.headText },
  });
</script>

<script lang="ts">
  import { cfg } from "../../puzzle";
  import { game } from "../../state/game.svelte";

  let { place, themed = false }: { place: "header" | "sheet"; themed?: boolean } = $props();
  const head = $derived(place === "header" && themed);
</script>

<div id="topic" {...stylex.attrs(s.line, place === "header" ? s.header : s.sheet, head && s.themed)}>
  {#if game.title}
    {cfg(game.count).name} · {game.placed.length} words ·
    <span {...stylex.attrs(s.title, head && s.titleThemed)}>{game.title}</span>
  {:else}Loading…{/if}
</div>
