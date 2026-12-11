<!-- An unlocked fact: the word as a coloured heading, and the sentence with the word highlighted. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const slide = stylex.keyframes({ from: { transform: "translateX(-14px)", opacity: 0 } });
  const s = stylex.create({
    li: {
      fontSize: 13.5,
      lineHeight: 1.45,
      paddingBlock: 9,
      paddingInline: 11,
      borderRadius: 12,
      backgroundColor: c.chip,
      borderLeftWidth: 4,
      borderLeftStyle: "solid",
    },
    wc: (color: string) => ({ borderLeftColor: color }),
    b: { display: "block", fontSize: 12, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 2 },
    color: (color: string) => ({ color }),
    mark: { backgroundColor: "transparent", fontWeight: 800 },
    fresh: { animationName: slide, animationDuration: ".45s", animationTimingFunction: "ease-out" },
  });
</script>

<script lang="ts">
  import { reEsc } from "../../util";

  let { show, fact, color, fresh }: { show: string; fact: string; color: string; fresh: boolean } = $props();
  const parts = $derived.by(() => {
    // eslint-disable-next-line security/detect-non-literal-regexp -- built from reEsc()-escaped text, so it matches literally
    const m = new RegExp(reEsc(show).replace(/ /g, "\\s+"), "i").exec(fact);
    return m ? [fact.slice(0, m.index), m[0], fact.slice(m.index + m[0].length)] : [fact, "", ""];
  });
</script>

<li {...stylex.attrs(s.li, s.wc(color), fresh && s.fresh)}>
  <b {...stylex.attrs(s.b, s.color(color))}>{show}</b>{parts[0]}{#if parts[1]}<mark
      {...stylex.attrs(s.mark, s.color(color))}
    >
      {parts[1]}
    </mark>{/if}{parts[2]}
</li>
