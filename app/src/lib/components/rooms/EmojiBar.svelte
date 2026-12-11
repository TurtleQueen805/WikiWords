<!-- Emoji cheers: the only way to talk in a room. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { bp, c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    row: { display: "flex", gap: 4, justifyContent: "space-between" },
    btn: {
      flex: 1,
      height: { default: 36, [bp.mobile]: 32 },
      borderRadius: 10,
      backgroundColor: c.chip,
      fontSize: { default: 19, [bp.mobile]: 17 },
      transition: "transform .1s",
      transform: { default: null, ":active": "scale(.9)" },
      opacity: { default: null, ":disabled": 0.4 },
    },
  });
</script>

<script lang="ts">
  import { MP_EMO, room, sendEmo } from "../../state/rooms.svelte";
</script>

<div id="mpEmos" {...stylex.attrs(s.row)}>
  {#each MP_EMO as e (e)}
    <button
      type="button"
      aria-label="Send {e}"
      disabled={room.emoWait}
      onclick={() => sendEmo(e)}
      {...stylex.attrs(s.btn)}
    >
      {e}
    </button>
  {/each}
</div>
