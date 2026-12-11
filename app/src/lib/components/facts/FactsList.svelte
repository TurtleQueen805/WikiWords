<!-- "Did you know?": facts unlocked by found words (newest first), and how many are still hidden. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    dyk: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginTop: 14,
      marginBottom: 8,
      fontSize: 12,
      letterSpacing: 1.5,
      textTransform: "uppercase",
      color: c.mute,
      fontWeight: 800,
    },
    count: { color: c.gold, letterSpacing: 0 },
    list: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8 },
    lock: {
      fontSize: 13.5,
      lineHeight: 1.45,
      paddingBlock: 9,
      paddingInline: 11,
      borderRadius: 12,
      backgroundColor: c.chip,
      borderLeftWidth: "4px",
      borderLeftStyle: "solid",
      borderLeftColor: "rgba(255,255,255,.2)",
      color: c.mute,
      fontStyle: "italic",
    },
  });
</script>

<script lang="ts">
  import { game, play } from "../../state/game.svelte";
  import { pc } from "../../state/theme.svelte";
  import FactItem from "./FactItem.svelte";

  const facts = $derived(game.info?.facts || {});
  const withFact = $derived(game.placed.filter(p => facts[p.w]));
  const got = $derived(
    [...game.found]
      .reverse()
      .map(w => game.placed.find(p => p.w === w))
      .filter(p => p && facts[p.w]) as typeof game.placed,
  );
  const hidden = $derived(withFact.length - got.length);
</script>

<div {...stylex.attrs(s.dyk)}>
  Did you know? <span id="lCount" {...stylex.attrs(s.count)}>
    {withFact.length ? `${got.length}/${withFact.length} unlocked` : ""}
  </span>
</div>
<ul id="facts" {...stylex.attrs(s.list)}>
  {#each got as p (p.w)}
    <FactItem show={p.show} fact={facts[p.w]} color={pc(p)} fresh={p.w === play.fresh} />
  {/each}
  {#if hidden > 0}
    <li {...stylex.attrs(s.lock)}>
      🔒 {hidden} more fact{hidden > 1 ? "s" : ""} hidden in the grid. Find words to unlock them!
    </li>
  {/if}
</ul>
