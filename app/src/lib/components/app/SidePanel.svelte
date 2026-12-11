<!-- The column beside the board: the room, the words and the actions (on phones, words and actions
     move into the footer). -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { bp } from "../../styles/tokens.stylex";

  const s = stylex.create({
    side: {
      display: "flex",
      flexDirection: "column",
      gap: { default: 12, [bp.mobile]: 8 },
      minHeight: 0,
      touchAction: "none",
    },
  });
</script>

<script lang="ts">
  import { room } from "../../state/rooms.svelte";
  import { ui } from "../../state/ui.svelte";
  import ActionBar from "../actions/ActionBar.svelte";
  import RoomCard from "../rooms/RoomCard.svelte";
  import WordsCard from "../words/WordsCard.svelte";
</script>

<aside {...stylex.attrs(s.side)}>
  {#if room.mp}<RoomCard mp={room.mp} />{/if}
  {#if !ui.mobile}
    <WordsCard />
    {#if !ui.big}<ActionBar />{/if}
  {/if}
</aside>
