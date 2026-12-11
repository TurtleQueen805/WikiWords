<!-- Falling confetti (see confetti() in state/confetti). -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";

  const fall = stylex.keyframes({ to: { transform: "translateY(110vh) rotate(720deg)" } });
  const s = stylex.create({
    layer: { position: "fixed", inset: 0, pointerEvents: "none", zIndex: 30, overflow: "hidden" },
    piece: {
      position: "absolute",
      top: -20,
      width: 10,
      height: 14,
      borderRadius: 2,
      animationName: fall,
      animationTimingFunction: "linear",
      animationFillMode: "forwards",
    },
    look: (left: string, color: string, dur: string, delay: string, rot: string) => ({
      left,
      backgroundColor: color,
      animationDuration: dur,
      animationDelay: delay,
      transform: rot,
    }),
  });
</script>

<script lang="ts">
  import { confettiState } from "../../state/confetti.svelte";
</script>

<div id="confetti" aria-hidden="true" {...stylex.attrs(s.layer)}>
  {#each confettiState.pieces as p (p.id)}
    <i {...stylex.attrs(s.piece, s.look(p.left + "vw", p.color, p.dur + "s", p.delay + "s", `rotate(${p.rot}deg)`))}
    ></i>
  {/each}
</div>
