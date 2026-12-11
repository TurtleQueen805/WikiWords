<!-- Emoji cheers from the room float in at the top right and fade away. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { bp, c } from "../../styles/tokens.stylex";

  const emo = stylex.keyframes({
    "0%": { transform: "translateY(12px) scale(.8)", opacity: 0 },
    "10%": { transform: "none", opacity: 1 },
    "80%": { opacity: 1 },
    "100%": { transform: "translateY(-16px)", opacity: 0 },
  });
  const s = stylex.create({
    fly: {
      position: "fixed",
      zIndex: 40,
      right: "clamp(10px, 2vw, 22px)",
      top: { default: 64, [bp.mobile]: 96 },
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-end",
      gap: 6,
      pointerEvents: "none",
    },
    item: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      paddingBlock: 6,
      paddingRight: 12,
      paddingLeft: 10,
      borderRadius: 99,
      backgroundColor: c.panel,
      borderWidth: 1.5,
      borderStyle: "solid",
      borderColor: c.line,
      backdropFilter: "blur(8px)",
      fontWeight: 800,
      fontSize: 14,
      animationName: emo,
      animationDuration: "2.6s",
      animationTimingFunction: "ease-out",
      animationFillMode: "forwards",
    },
    b: { fontSize: 24, lineHeight: 1 },
  });
</script>

<script lang="ts">
  import { room } from "../../state/rooms.svelte";
  import { dot } from "./dot";
</script>

<div id="emoFly" aria-live="polite" {...stylex.attrs(s.fly)}>
  {#each room.emos as m (m.key)}
    <div {...stylex.attrs(s.item)}>
      <i {...stylex.attrs(dot.dot, dot.color(m.color))}></i><span>{m.name}</span><b {...stylex.attrs(s.b)}>{m.e}</b>
    </div>
  {/each}
</div>
