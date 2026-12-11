<!-- One Wikipedia search result with a tick box (ticked and locked if it's already saved). -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    label: {
      display: "flex",
      gap: 10,
      alignItems: "flex-start",
      paddingBlock: 8,
      paddingInline: 10,
      borderRadius: 12,
      backgroundColor: "rgba(255,255,255,.06)",
      cursor: "pointer",
    },
    box: { width: 18, height: 18, marginTop: 2, accentColor: c.accent, flex: "none" },
    b: { display: "block", fontSize: 14 },
    small: { display: "block", fontSize: 12, color: c.mute, lineHeight: 1.35 },
    got: { color: c.lime, fontSize: 12, fontWeight: 700 },
  });
  /** search snippets come as HTML; keep only the text */
  const strip = (h: string) => new DOMParser().parseFromString(h, "text/html").body.textContent || "";
</script>

<script lang="ts">
  let {
    title,
    snippet,
    saved,
    checked,
    onchange,
  }: { title: string; snippet: string; saved: boolean; checked: boolean; onchange: (on: boolean) => void } = $props();
</script>

<li>
  <label {...stylex.attrs(s.label)}>
    <input
      type="checkbox"
      checked={saved || checked}
      disabled={saved}
      onchange={e => onchange(e.currentTarget.checked)}
      {...stylex.attrs(s.box)}
    />
    <span>
      <b {...stylex.attrs(s.b)}>
        {title}
        {#if saved}<span {...stylex.attrs(s.got)}>✓ saved</span>{/if}
      </b>
      <small {...stylex.attrs(s.small)}>{strip(snippet).slice(0, 160)}…</small>
    </span>
  </label>
</li>
