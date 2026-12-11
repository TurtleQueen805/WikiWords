<!-- The room, beside the board: code and mode, team score or battle bars, top players, emoji cheers. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { bp, c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    card: {
      paddingBlock: { default: 10, [bp.mobile]: 8 },
      paddingInline: { default: 12, [bp.mobile]: 10 },
      display: "flex",
      flexDirection: "column",
      gap: { default: 8, [bp.mobile]: 6 },
      flex: "none",
    },
    big: { flex: 1, minHeight: 0, padding: 16, gap: 12 },
    open: {
      fontWeight: 800,
      fontSize: 13,
      letterSpacing: 1,
      textTransform: "uppercase",
      color: c.mute,
      padding: 0,
      textAlign: "left",
    },
    code: { color: c.text, letterSpacing: 2 },
    chips: {
      listStyle: "none",
      margin: 0,
      padding: 0,
      display: "flex",
      flexWrap: "wrap",
      gap: 6,
      maxHeight: { default: "30dvh", [bp.mobile]: 58 },
      overflow: { default: "auto", [bp.mobile]: "hidden" },
    },
    chipsBig: { maxHeight: "none", flex: 1, alignContent: "flex-start", gap: 8 },
    more: {
      fontSize: 12,
      color: c.mute,
      fontWeight: 700,
      marginTop: -2,
      display: { default: null, [bp.mobile]: "none" },
    },
  });
</script>

<script lang="ts">
  import { mpMe, MP_CHIPS, openMp, type Mp } from "../../state/rooms.svelte";
  import { ui } from "../../state/ui.svelte";
  import { card } from "../ui/card";
  import EmojiBar from "./EmojiBar.svelte";
  import PlayerChip from "./PlayerChip.svelte";
  import TeamBars from "./TeamBars.svelte";
  import TeamScore from "./TeamScore.svelte";
  import { MODE_NAME, sortedPlayers } from "./players";

  let { mp }: { mp: Mp } = $props();
  const ps = $derived(sortedPlayers());
  // the sidebar shows the top finders (and you); big screen shows everyone
  const shown = $derived.by(() => {
    let list = ui.big || ps.length <= MP_CHIPS ? ps : ps.slice(0, MP_CHIPS - 1);
    const me = mpMe();
    if (me && !list.some(p => p.id === mp.me)) list = list.concat(me);
    return list;
  });
</script>

<section id="mpCard" aria-label="Room" {...stylex.attrs(card.card, s.card, ui.big && s.big)}>
  <button id="mpCardOpen" type="button" onclick={openMp} {...stylex.attrs(s.open)}>
    Room <b id="mpCCode" {...stylex.attrs(s.code)}>{mp.code}</b> · <span id="mpCMode">{MODE_NAME[mp.mode]}</span> ·
    <span id="mpCCount">{ps.length === 1 ? "just you" : `${ps.length} players`}</span>
  </button>
  {#if mp.mode === "coop"}<TeamScore />{/if}
  <ul id="mpCPlayers" {...stylex.attrs(s.chips, ui.big && s.chipsBig)}>
    {#each shown as p (p.id)}<PlayerChip {p} me={p.id === mp.me} />{/each}
  </ul>
  {#if mp.mode === "battle"}<TeamBars {mp} />{/if}
  {#if !ui.big && ps.length > shown.length}<div id="mpMore" {...stylex.attrs(s.more)}>
      + {ps.length - shown.length} more players
    </div>{/if}
  <EmojiBar />
</section>
