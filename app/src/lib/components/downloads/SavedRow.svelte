<!-- A saved topic in Downloads: its size, star to keep it for good, ✕ to remove it. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    li: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      paddingBlock: 6,
      paddingRight: 6,
      paddingLeft: 12,
      borderRadius: 12,
      backgroundColor: "rgba(255,255,255,.06)",
    },
    t: {
      flex: 1,
      minWidth: 0,
      fontWeight: 700,
      fontSize: 14,
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
    small: { color: c.mute, fontSize: 12, whiteSpace: "nowrap" },
    btn: { width: 34, height: 34, borderRadius: 10, flex: "none" },
    pin: { opacity: 0.4, filter: "grayscale(1)" },
    pinned: { opacity: 1, filter: "none" },
    del: { backgroundColor: { default: null, ":hover": "rgba(255,79,163,.25)" } },
  });
</script>

<script lang="ts">
  import { KB_PIC } from "../../library";
  import type { TopicRecord } from "../../types";
  import { fmtMB } from "../../util";

  let { topic, onpin, onremove }: { topic: TopicRecord; onpin: () => void; onremove: () => void } = $props();
  const pinned = $derived(!!topic.pinned);
</script>

<li {...stylex.attrs(s.li)}>
  <span {...stylex.attrs(s.t)}>{topic.title}</span>
  <small {...stylex.attrs(s.small)}>{fmtMB((topic.text || "").length + (topic.thumb ? KB_PIC * 1e3 : 0))}</small>
  <button
    type="button"
    aria-pressed={pinned}
    title={pinned ? "Starred: kept until you remove it" : "Star to keep it for good"}
    aria-label="Star {topic.title}"
    onclick={onpin}
    {...stylex.attrs(s.btn, s.pin, pinned && s.pinned)}
  >
    ⭐
  </button>
  <button
    type="button"
    title="Remove"
    aria-label="Remove {topic.title}"
    onclick={onremove}
    {...stylex.attrs(s.btn, s.del)}
  >
    ✕
  </button>
</li>
