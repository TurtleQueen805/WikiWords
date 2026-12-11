<!-- A saved topic: tap the name to play it, tap ⭐ to keep it offline for good. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";

  const s = stylex.create({
    chip: { display: "inline-flex", alignItems: "center", gap: 6, paddingLeft: 14, paddingRight: 4 },
    pin: {
      width: 28,
      height: 28,
      borderRadius: "50%",
      fontSize: 15,
      lineHeight: 1,
      opacity: 0.45,
      filter: "grayscale(1)",
    },
    pinned: { opacity: 1, filter: "none" },
  });
</script>

<script lang="ts">
  import type { TopicRecord } from "../../types";
  import { chipLook } from "./chips";

  let { topic, onplay, onpin }: { topic: TopicRecord; onplay: () => void; onpin: () => void } = $props();
  const pinned = $derived(!!topic.pinned);
</script>

<span {...stylex.attrs(chipLook.chip, s.chip)}>
  <button type="button" onclick={onplay}>{topic.title}</button>
  <button
    type="button"
    aria-pressed={pinned}
    aria-label="{pinned ? 'Unpin' : 'Keep'} {topic.title} offline"
    title={pinned ? "Kept offline for good" : "Keep offline for good"}
    onclick={onpin}
    {...stylex.attrs(s.pin, pinned && s.pinned)}
  >
    ⭐
  </button>
</span>
