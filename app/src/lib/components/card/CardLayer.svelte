<!-- A special word was found: speed lines sweep left to right, the card flies in and floats until collected. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { bp } from "../../styles/tokens.stylex";

  const fadeIn = stylex.keyframes({ from: { opacity: 0 } });
  const fadeOut = stylex.keyframes({ to: { opacity: 0 } });
  const cardIn = stylex.keyframes({
    "0%": { transform: "translateX(-120vw) rotate(-18deg) scale(.7)" },
    "60%": { transform: "translateX(4vw) rotate(4deg) scale(1.04)" },
    "100%": { transform: "none" },
  });
  const floaty = stylex.keyframes({
    "0%, 100%": { transform: "translateY(0) rotate(-1deg)" },
    "50%": { transform: "translateY(-12px) rotate(1.2deg)" },
  });
  const cardOut = stylex.keyframes({ to: { transform: "translateX(120vw) rotate(14deg) scale(.6)" } });
  const btnIn = stylex.keyframes({ to: { opacity: 1 } });
  const s = stylex.create({
    layer: {
      position: "fixed",
      inset: 0,
      zIndex: 70,
      display: "grid",
      placeItems: "center",
      animationName: fadeIn,
      animationDuration: ".25s",
      animationTimingFunction: "ease-out",
      backgroundImage: "radial-gradient(circle at 50% 50%, rgba(20,10,60,.35), rgba(8,4,24,.82))",
    },
    out: {
      animationName: fadeOut,
      animationDuration: ".35s",
      animationTimingFunction: "ease-in",
      animationFillMode: "forwards",
    },
    speed: { position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" },
    stage: {
      position: "relative",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 18,
      perspective: 1000,
    },
    wrap: {
      width: "min(300px, 74vw, calc((100dvh - 140px) * .716))",
      aspectRatio: "63/88",
      animationName: { default: cardIn, [bp.reduced]: "none" },
      animationDuration: "1s",
      animationTimingFunction: "cubic-bezier(.2,.9,.25,1.12)",
      animationFillMode: "both",
    },
    floating: {
      animationName: { default: floaty, [bp.reduced]: "none" },
      animationDuration: "5.5s",
      animationTimingFunction: "ease-in-out",
      animationIterationCount: "infinite",
    },
    leaving: {
      animationName: cardOut,
      animationDuration: ".35s",
      animationTimingFunction: "ease-in",
      animationFillMode: "forwards",
    },
    ok: {
      height: 48,
      paddingInline: 26,
      fontSize: 17,
      opacity: { default: 0, [bp.reduced]: 1 },
      animationName: btnIn,
      animationDuration: ".4s",
      animationTimingFunction: "ease-out",
      animationDelay: ".9s",
      animationFillMode: "forwards",
    },
  });
</script>

<script lang="ts">
  import { card, closeCard } from "../../state/cards.svelte";
  import Button from "../ui/Button.svelte";
  import HoloCard from "./HoloCard.svelte";
  import { holoLight, speedLines } from "./motion";

  let tcg = $state<HTMLElement>(),
    ok = $state<HTMLButtonElement>();
  let floating = $state(false);
  // each new card: speed lines, then the card floats, the button takes focus and the holo light follows the pointer
  function arrive(layer: HTMLElement) {
    void card.seq;
    floating = false;
    speedLines(layer.querySelector("canvas") as HTMLCanvasElement);
    const f = setTimeout(() => (floating = true), 1000),
      k = setTimeout(() => ok?.focus({ preventScroll: true }), 950);
    const stop = tcg ? holoLight(layer, tcg) : undefined;
    return () => {
      clearTimeout(f);
      clearTimeout(k);
      stop?.();
    };
  }
</script>

<div
  id="cardLayer"
  {@attach arrive}
  onclick={e => {
    if (e.target === e.currentTarget) closeCard();
  }}
  {...stylex.attrs(s.layer, card.leaving && s.out)}
>
  <canvas aria-hidden="true" {...stylex.attrs(s.speed)}></canvas>
  <div role="dialog" aria-modal="true" aria-labelledby="tcgName" {...stylex.attrs(s.stage)}>
    <div {...stylex.attrs(s.wrap, floating && s.floating, card.leaving && s.leaving)}>
      <HoloCard bind:el={tcg} name={card.name} type={card.type} no={card.no} text={card.text} img={card.img} />
    </div>
    <Button id="tcgOk" variant="go" bind:el={ok} onclick={closeCard} xstyle={s.ok}>Collect ✦</Button>
  </div>
</div>
