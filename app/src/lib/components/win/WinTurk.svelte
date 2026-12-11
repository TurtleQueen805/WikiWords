<!-- Turk says hi on the win screen when he didn't drop by during the game. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c, font } from "../../styles/tokens.stylex";

  const s = stylex.create({
    box: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      marginTop: 14,
      marginInline: "auto",
      maxWidth: 440,
      textAlign: "left",
      backgroundColor: "#fff",
      color: c.ink,
      borderRadius: 18,
      paddingTop: 10,
      paddingRight: 14,
      paddingBottom: 12,
      paddingLeft: 6,
    },
    pic: { flex: "none", width: 96 },
    name: { fontFamily: font.display, fontWeight: 400, color: "#1f9e8f", fontSize: 16 },
    p: { marginTop: 2, marginBottom: 8, marginInline: 0, fontSize: 14, lineHeight: 1.4, color: c.ink },
    btn: { height: 34, fontSize: 13, paddingInline: 12, boxShadow: "0 3px 0 #c99a00" },
  });
</script>

<script lang="ts">
  import type { Quip } from "../../state/turk.svelte";
  import TurkSvg from "../turk/TurkSvg.svelte";
  import LinkButton from "../ui/LinkButton.svelte";

  let { quip }: { quip: Quip } = $props();
</script>

<div id="winTurk" {...stylex.attrs(s.box)}>
  <TurkSvg xstyle={s.pic} />
  <div>
    <b {...stylex.attrs(s.name)}>Turk the Turtle</b>
    <p id="winTurkSay" {...stylex.attrs(s.p)}>{quip.say}</p>
    <LinkButton href={quip.url} xstyle={s.btn}>{quip.label}</LinkButton>
  </div>
</div>
