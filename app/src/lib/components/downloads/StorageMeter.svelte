<!-- How much of the browser's storage WikiWords uses, and how many topics are saved. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    meter: { marginTop: 4, marginBottom: 6 },
    track: { height: 12, backgroundColor: "rgba(255,255,255,.12)" },
    fill: { transition: "width .3s" },
    txt: { fontSize: 13, color: c.mute, marginTop: 6 },
  });
</script>

<script lang="ts">
  import { dl } from "../../state/downloads.svelte";
  import ProgressBar from "../ui/ProgressBar.svelte";
</script>

<div {...stylex.attrs(s.meter)}>
  <ProgressBar pct={dl.meterPct} xstyle={s.track} fill={s.fill} />
  <div id="meterTxt" {...stylex.attrs(s.txt)}>{dl.meterText}</div>
</div>
