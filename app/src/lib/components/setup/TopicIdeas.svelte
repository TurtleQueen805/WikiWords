<!-- Sample topics online; a note about saved topics offline. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";

  const s = stylex.create({
    off: {
      marginTop: -4,
      marginBottom: 10,
      marginInline: 0,
      paddingBlock: 10,
      paddingInline: 12,
      borderRadius: 12,
      backgroundColor: "rgba(61,224,255,.14)",
      color: "#c9f6ff",
      fontWeight: 600,
      fontSize: 14,
    },
  });
</script>

<script lang="ts">
  import { SAMPLES } from "../../constants";
  import { pickSample } from "../../state/setup.svelte";
  import { ui } from "../../state/ui.svelte";
  import Chip from "../ui/Chip.svelte";
  import Label from "../ui/Label.svelte";
  import { chipLook } from "./chips";
</script>

{#if ui.online}
  <Label>Or try one</Label>
  <div id="samples" {...stylex.attrs(chipLook.row)}>
    {#each SAMPLES as t (t)}<Chip onclick={() => pickSample(t)}>{t}</Chip>{/each}
  </div>
{:else}
  <div id="offNote" {...stylex.attrs(s.off)}>
    📴 You're offline. Pick a topic you've played before or a starter puzzle.
  </div>
{/if}
