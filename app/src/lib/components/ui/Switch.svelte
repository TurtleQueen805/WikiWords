<!-- An on/off row in a dialog: label text on the left, switch on the right. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    row: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      marginTop: 14,
      paddingBlock: 10,
      paddingInline: 12,
      borderRadius: 14,
      backgroundColor: "rgba(255,255,255,.07)",
      fontWeight: 600,
      fontSize: 14,
      cursor: "pointer",
    },
    input: { position: "absolute", opacity: 0, pointerEvents: "none" },
    track: {
      flex: "none",
      width: 46,
      height: 26,
      borderRadius: 99,
      backgroundColor: "rgba(255,255,255,.2)",
      position: "relative",
      transition: "background .2s",
    },
    on: { backgroundColor: c.lime },
    focus: { outline: `3px solid ${c.accent}`, outlineOffset: 2 },
    knob: {
      position: "absolute",
      top: 3,
      left: 3,
      width: 20,
      height: 20,
      borderRadius: "50%",
      backgroundColor: "#fff",
      transition: "transform .2s",
    },
    knobOn: { transform: "translateX(20px)" },
  });
</script>

<script lang="ts">
  import type { Snippet } from "svelte";

  let {
    checked,
    onchange,
    id,
    children,
  }: { checked: boolean; onchange: (on: boolean) => void; id?: string; children: Snippet } = $props();
  let focused = $state(false);
</script>

<label {...stylex.attrs(s.row)}>
  <span>{@render children()}</span>
  <input
    type="checkbox"
    role="switch"
    {id}
    {checked}
    onchange={e => onchange(e.currentTarget.checked)}
    onfocus={e => (focused = e.currentTarget.matches(":focus-visible"))}
    onblur={() => (focused = false)}
    {...stylex.attrs(s.input)}
  />
  <i {...stylex.attrs(s.track, checked && s.on, focused && s.focus)}>
    <i {...stylex.attrs(s.knob, checked && s.knobOn)}></i>
  </i>
</label>
