<!-- Shown when the article has a community theme: its emoji and name. Tap to turn it off for this puzzle. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";

  const s = stylex.create({
    chip: {
      flex: "none",
      height: 44,
      paddingInline: { default: 12, "@media (max-width: 700px)": 0 },
      gap: 6,
      fontSize: 14,
      maxWidth: 190,
      width: { default: null, "@media (max-width: 700px)": 44 },
    },
    off: { opacity: 0.65, textDecoration: "line-through" },
    name: {
      overflow: "hidden",
      textOverflow: "ellipsis",
      display: { default: null, "@media (max-width: 700px)": "none" },
    },
  });
</script>

<script lang="ts">
  import { toggleTheme } from "../../state/actions.svelte";
  import { game } from "../../state/game.svelte";
  import { theme } from "../../state/theme.svelte";
  import type { Theme } from "../../types";
  import Button from "../ui/Button.svelte";
  import { hdr } from "./styles";

  let { found }: { found: Theme } = $props();
  const title = $derived(
    (game.noTheme ? "Turn on the " : "Turn off the ") +
      found.name +
      " theme" +
      (found.author ? " (by " + found.author + ")" : ""),
  );
</script>

<Button
  id="themeChip"
  aria-pressed={!game.noTheme}
  {title}
  aria-label={title}
  onclick={toggleTheme}
  xstyle={[s.chip, !!theme.active && hdr.themed, game.noTheme && s.off]}
>
  <span aria-hidden="true">{found.icon}</span><span {...stylex.attrs(s.name)}>{found.name}</span>
</Button>
