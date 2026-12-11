<!-- One word to find. Found: filled with its colour and struck through. Special (has a picture): shimmers. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const shimmer = stylex.keyframes({ to: { backgroundPosition: "300% 0" } });
  const rainbow = "linear-gradient(110deg, #ff4fa3, #ffd23f, #3de0ff, #b98cff, #ff4fa3)";
  const s = stylex.create({
    li: {
      paddingBlock: 6,
      paddingInline: 11,
      borderRadius: 10,
      backgroundColor: c.chip,
      fontWeight: 800,
      fontSize: "clamp(13px, 1.3vw, 15px)",
      letterSpacing: 0.3,
      transition: "all .25s",
    },
    done: {
      color: "#fff",
      textShadow: "0 0 2px rgba(20,10,50,.7), 0 1px 2px rgba(20,10,50,.55)",
      textDecorationLine: "line-through",
      textDecorationThickness: 2,
    },
    wc: (color: string) => ({ backgroundColor: color }),
    special: {
      position: "relative",
      backgroundImage: rainbow,
      backgroundSize: "300% 100%",
      color: "#1b1145",
      animationName: shimmer,
      animationDuration: "3s",
      animationTimingFunction: "linear",
      animationIterationCount: "infinite",
      "::before": { content: '"✦ "' },
    },
    specialDone: { opacity: 0.85, color: "#fff" },
    // phones: big chips in one scrolling row; the open sheet wraps them
    dock: { flex: "none", whiteSpace: "nowrap", fontSize: 17, paddingBlock: 9, paddingInline: 15, borderRadius: 14 },
    dockDone: { order: 1 },
    open: { fontSize: 18, paddingBlock: 10, paddingInline: 16 },
  });
</script>

<script lang="ts">
  type Props = { show: string; color: string; done: boolean; special: boolean; dock: boolean; open: boolean };
  let { show, color, done, special, dock, open }: Props = $props();
</script>

<li
  title={special ? "Has a picture: find it for a holo card" : undefined}
  {...stylex.attrs(
    s.li,
    done && !special && s.wc(color),
    done && s.done,
    special && s.special,
    special && done && s.specialDone,
    dock && s.dock,
    dock && done && !open && s.dockDone,
    dock && open && s.open,
  )}
>
  {show}
</li>
