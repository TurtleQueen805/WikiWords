<!-- Big screen view: "Join at wikiwords… → 👥 → code ABCD" across the header. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c, font } from "../../styles/tokens.stylex";

  const s = stylex.create({
    row: {
      display: "flex",
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      whiteSpace: "nowrap",
      overflow: "hidden",
    },
    say: { fontSize: 15, color: c.mute, fontWeight: 700 },
    url: { fontSize: "clamp(15px, 1.5vw, 20px)" },
    code: {
      fontFamily: font.display,
      fontWeight: 400,
      fontSize: "clamp(32px, 3.4vw, 46px)",
      letterSpacing: 6,
      color: c.accent,
      lineHeight: 1,
    },
  });
</script>

<script lang="ts">
  let { code }: { code: string } = $props();
  const url = (location.host + location.pathname).replace(/index\.html$/, "").replace(/\/$/, "");
</script>

<div id="mpBigJoin" {...stylex.attrs(s.row)}>
  <span {...stylex.attrs(s.say)}>Join at</span><b {...stylex.attrs(s.url)}>{url}</b>
  <span {...stylex.attrs(s.say)}>→ 👥 → code</span><strong {...stylex.attrs(s.code)}>{code}</strong>
</div>
