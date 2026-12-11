<!-- About this topic: picture, summary and unlocked facts, with the Wikipedia source.
     A side column on wide screens; a drawer on smaller ones (swipe left or tap outside to close on phones). -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { bp, c, space } from "../../styles/tokens.stylex";

  const s = stylex.create({
    learn: {
      display: "flex",
      flexDirection: "column",
      minHeight: 0,
      overflow: "hidden",
      padding: 0,
      position: { default: null, [bp.drawer]: "fixed" },
      zIndex: { default: null, [bp.drawer]: 15 },
      top: { default: null, [bp.drawer]: 0 },
      bottom: { default: null, [bp.drawer]: 0 },
      left: { default: null, [bp.drawer]: 0 },
      width: { default: null, [bp.drawer]: "min(380px, 90vw)" },
      borderRadius: { default: space.radius, [bp.drawer]: "0 18px 18px 0" },
      backgroundColor: { default: c.panel, [bp.drawer]: c.drawer },
      transform: { default: null, [bp.drawer]: "translateX(-105%)" },
      transition: { default: null, [bp.drawer]: "transform .3s, visibility .3s" },
      visibility: { default: null, [bp.drawer]: "hidden" },
      touchAction: { default: null, [bp.mobile]: "pan-y" },
    },
    open: { transform: "none", visibility: "visible", boxShadow: "20px 0 60px rgba(0,0,0,.5)" },
    dragging: { transition: "none" },
    scroll: { overflow: "auto", minHeight: 0, padding: 14, flex: 1 },
    hero: {
      width: "100%",
      aspectRatio: "16/10",
      objectFit: "cover",
      borderRadius: 12,
      display: "block",
      marginBottom: 10,
      backgroundColor: "rgba(255,255,255,.06)",
    },
    h3: { marginTop: 0, marginBottom: 6, marginInline: 0, fontSize: 19, fontWeight: 800, lineHeight: 1.15 },
    sum: { margin: 0, color: c.text, opacity: 0.9, fontSize: 14, lineHeight: 1.5 },
    src: {
      paddingBlock: 8,
      paddingInline: 14,
      borderTop: `1px solid ${c.line}`,
      fontSize: 12,
      color: c.mute,
      flex: "none",
    },
    a: { color: c.link },
    close: {
      display: { default: "none", [bp.drawer]: "inline-flex" },
      position: "absolute",
      top: 10,
      right: 10,
      zIndex: 2,
    },
    grab: {
      display: { default: "none", [bp.mobile]: "block" },
      position: "absolute",
      right: 6,
      top: "50%",
      width: 5,
      height: 56,
      marginTop: -28,
      borderRadius: 9,
      backgroundColor: c.line,
    },
    scrim: {
      display: { default: "none", [bp.mobile]: "block" },
      position: "fixed",
      inset: 0,
      zIndex: 14,
      backgroundColor: "rgba(10,6,30,.45)",
      opacity: 0,
      pointerEvents: "none",
      transition: "opacity .3s",
    },
    scrimOn: { opacity: 1, pointerEvents: "auto" },
  });
</script>

<script lang="ts">
  import { closeFacts, game } from "../../state/game.svelte";
  import { ui } from "../../state/ui.svelte";
  import Button from "../ui/Button.svelte";
  import { card } from "../ui/card";
  import FactsList from "./FactsList.svelte";
  import { swipeToClose } from "./swipe";

  let dragging = $state(false);
  const I = $derived(game.info || { summary: "", facts: {}, url: "", thumb: "" });
  // the scrim is the element just before the panel
  const swipe = (el: HTMLElement) => swipeToClose(el, el.previousElementSibling as HTMLElement, d => (dragging = d));
</script>

<div onclick={closeFacts} aria-hidden="true" {...stylex.attrs(s.scrim, ui.learnOpen && s.scrimOn)}></div>
<section
  id="learn"
  {@attach swipe}
  aria-label="About this topic"
  {...stylex.attrs(card.card, s.learn, ui.learnOpen && s.open, dragging && s.dragging)}
>
  <div aria-hidden="true" {...stylex.attrs(s.grab)}></div>
  <Button icon aria-label="Close" onclick={closeFacts} xstyle={s.close}>✕</Button>
  <div {...stylex.attrs(s.scroll)}>
    {#if I.thumb}<img src={I.thumb} alt={game.title} crossorigin="anonymous" {...stylex.attrs(s.hero)} />{/if}
    <h3 {...stylex.attrs(s.h3)}>{game.title}</h3>
    <p {...stylex.attrs(s.sum)}>{I.summary || "Find words to unlock facts about this topic."}</p>
    <FactsList />
  </div>
  <div {...stylex.attrs(s.src)}>
    {#if I.url}From <a href={I.url} target="_blank" rel="noopener" {...stylex.attrs(s.a)}>Wikipedia: {game.title}</a> · CC
      BY-SA{:else}Text you pasted{/if}
  </div>
</section>
