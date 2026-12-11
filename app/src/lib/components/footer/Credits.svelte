<!-- Where the words come from, and charities worth a look. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    a: { color: c.link, fontWeight: 600, textDecoration: { default: "none", ":hover": "underline" } },
    themed: { color: c.footLink },
    donate: { color: c.gold },
  });
  const SEP = " · ";
  const CHARITIES = [
    ["Child's Play", "https://childsplaycharity.org/"],
    ["AbleGamers", "https://ablegamers.org/"],
    ["SpecialEffect", "https://www.specialeffect.org.uk/"],
  ] as const;
</script>

<script lang="ts">
  let { themed = false }: { themed?: boolean } = $props();
  const a = $derived(stylex.attrs(s.a, themed && s.themed));
</script>

<span>
  Words and facts from <a href="https://www.wikipedia.org/" target="_blank" rel="noopener" {...a}>Wikipedia</a>, free
  for everyone.
  <a
    href="https://donate.wikimedia.org/"
    target="_blank"
    rel="noopener"
    {...stylex.attrs(s.a, s.donate, themed && s.themed)}
  >
    ❤ Donate to Wikipedia
  </a>
</span>
<span>
  Gaming for good:
  {#each CHARITIES as [name, href], i (href)}{#if i}{SEP}{/if}<a {href} target="_blank" rel="noopener" {...a}>
      {name}
    </a>{/each}
</span>
