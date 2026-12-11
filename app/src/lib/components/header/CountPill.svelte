<!-- "3/12": words found. In the header, or in the words sheet tab on phones. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { bp, c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    i: { fontStyle: "normal", fontSize: 15, color: c.star, display: { default: null, [bp.small]: "none" } },
    ico: { width: 16, height: 16 },
    /** in the sheet tab */
    tab: { height: 24, paddingInline: 9, fontSize: 13, gap: 4 },
  });
</script>

<script lang="ts">
  import { game } from "../../state/game.svelte";
  import Icon from "../ui/Icon.svelte";
  import Pill from "../ui/Pill.svelte";
  import { hdr } from "./styles";

  let { themed = false, inTab = false }: { themed?: boolean; inTab?: boolean } = $props();
</script>

<Pill id="countPill" title="Words found" xstyle={[themed && !inTab && hdr.themed, hdr.pillTiny, inTab && s.tab]}>
  <i {...stylex.attrs(s.i)}><Icon name="star" xstyle={s.ico} /></i><span id="count">
    {game.found.length}/{game.placed.length}
  </span>
</Pill>
