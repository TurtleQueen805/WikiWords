<!-- Phones: the grab handle on the words sheet. Tap or drag it to show every word. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    tab: {
      display: "flex",
      flex: "none",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "flex-start",
      gap: 4,
      width: "100%",
      height: 40,
      margin: 0,
      paddingTop: 6,
      paddingInline: 0,
      paddingBottom: 0,
      borderWidth: 0,
      backgroundColor: "transparent",
      color: c.text,
      cursor: "grab",
      touchAction: "none",
    },
    grip: { width: 40, height: 4, borderRadius: 9, backgroundColor: c.mute, opacity: 0.5 },
    row: { display: "flex", alignItems: "center", gap: 8, fontSize: 15, letterSpacing: 0.3 },
    b: { fontWeight: 800 },
    chev: { width: 16, height: 16, opacity: 0.7, transition: "transform .3s" },
    flip: { transform: "rotate(180deg)" },
  });
</script>

<script lang="ts">
  import { ui } from "../../state/ui.svelte";
  import CountPill from "../header/CountPill.svelte";
  import Icon from "../ui/Icon.svelte";
</script>

<button
  id="sheetTab"
  type="button"
  aria-expanded={ui.sheetOpen}
  aria-label={ui.sheetOpen ? "Hide words" : "Show all words"}
  {...stylex.attrs(s.tab)}
>
  <i {...stylex.attrs(s.grip)}></i>
  <span {...stylex.attrs(s.row)}>
    <b {...stylex.attrs(s.b)}>Words</b><CountPill inTab /><Icon
      name="chevronUp"
      xstyle={[s.chev, ui.sheetOpen && s.flip]}
    />
  </span>
</button>
