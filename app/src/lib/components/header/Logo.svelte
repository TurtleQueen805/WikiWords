<!-- "WikiWords" in the display font, "Words" in the accent (or the theme's logo colour). -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { bp, c, font } from "../../styles/tokens.stylex";

  const s = stylex.create({
    logo: {
      fontFamily: font.display,
      letterSpacing: 0.5,
      lineHeight: 1,
      fontSize: { default: "clamp(22px, 3vw, 30px)", [bp.small]: 19, [bp.tiny]: 15.5 },
      flex: { default: "none", [bp.mobile]: "0 1 auto" },
      overflow: { default: null, [bp.mobile]: "hidden" },
      whiteSpace: { default: null, [bp.mobile]: "nowrap" },
    },
    b: { color: c.gold, fontWeight: 400 },
    themed: { color: c.logo },
  });
</script>

<script lang="ts">
  let { themed }: { themed: boolean } = $props();
</script>

<div {...stylex.attrs(s.logo)}>Wiki<b {...stylex.attrs(s.b, themed && s.themed)}>Words</b></div>
