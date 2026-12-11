<!-- Topics played before (pinned first), plus starter puzzles when offline. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";

  const s = stylex.create({
    note: { textTransform: "none", letterSpacing: 0, fontWeight: 600, opacity: 0.8, marginLeft: 6 },
  });
</script>

<script lang="ts">
  import { playSaved, playStarter, setup, togglePin } from "../../state/setup.svelte";
  import Chip from "../ui/Chip.svelte";
  import Label from "../ui/Label.svelte";
  import SavedChip from "./SavedChip.svelte";
  import { chipLook } from "./chips";
</script>

{#if setup.saved.length || setup.starters.length}
  <div id="savedWrap">
    <Label>Saved topics <span {...stylex.attrs(s.note)}>⭐ keeps a topic for good</span></Label>
    <div id="saved" {...stylex.attrs(chipLook.row)}>
      {#each setup.saved as r (r.key)}<SavedChip
          topic={r}
          onplay={() => playSaved(r.key)}
          onpin={() => togglePin(r.key)}
        />{/each}
      {#each setup.starters as st (st.title)}<Chip dashed onclick={() => playStarter(st)}>{st.title}</Chip>{/each}
    </div>
  </div>
{/if}
