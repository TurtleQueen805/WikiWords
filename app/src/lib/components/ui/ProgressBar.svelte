<!-- A slim progress bar; `fill` styles the moving part. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    track: { height: 10, borderRadius: 99, backgroundColor: c.chip, overflow: "hidden", flex: "none" },
    bar: {
      height: "100%",
      borderRadius: 99,
      backgroundImage: `linear-gradient(90deg, ${c.cyan}, ${c.lime})`,
      transition: "width .4s",
    },
    width: (pct: number) => ({ width: `${pct}%` }),
  });
</script>

<script lang="ts">
  import type { StyleXStyles } from "@stylexjs/stylex";

  let { pct, xstyle, fill }: { pct: number; xstyle?: StyleXStyles; fill?: StyleXStyles } = $props();
</script>

<div {...stylex.attrs(s.track, xstyle)}><div {...stylex.attrs(s.bar, fill, s.width(pct))}></div></div>
