<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { bp, c } from "./styles/tokens.stylex";
  const s = stylex.create({ x: { color: { default: c.text, [bp.mobile]: c.accent, ":hover": "red" }, width: 20 } });
</script>
<script lang="ts">
  import Icon from "./components/ui/Icon.svelte";
</script>
<div {...stylex.attrs(s.x)}><Icon name="star" /></div>
