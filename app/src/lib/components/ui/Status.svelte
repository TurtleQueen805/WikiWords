<!-- A status line under a form ("Grabbing the article…", errors in pink). -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    status: { minHeight: "1.4em", marginTop: 12, fontWeight: 600, color: c.cyan },
    err: { color: "#ff8fbf" },
  });
</script>

<script lang="ts">
  let { id, text, err = false }: { id?: string; text: string; err?: boolean } = $props();
</script>

<div {id} role="status" {...stylex.attrs(s.status, err && s.err)}>{text}</div>
