<!-- A dialog heading: "Pick a **topic**" with the last part in the accent colour. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c, font } from "../../styles/tokens.stylex";

  const s = stylex.create({
    h2: { margin: 0, fontFamily: font.display, fontWeight: 400, fontSize: "clamp(28px, 6vw, 38px)", lineHeight: 1.05 },
    b: { color: c.accent, fontWeight: 400 },
  });
</script>

<script lang="ts">
  import type { StyleXStyles } from "@stylexjs/stylex";

  type Props = { id?: string; text: string; bold: string; boldId?: string; boldStyle?: StyleXStyles };
  let { id, text, bold, boldId, boldStyle }: Props = $props();
</script>

<h2 {id} {...stylex.attrs(s.h2)}>{text}<b id={boldId} {...stylex.attrs(s.b, boldStyle)}>{bold}</b></h2>
