<!-- Turk pops up in the corner every 5 minutes of play with a nudge to support Wikipedia or a charity. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { bp, c, font } from "../../styles/tokens.stylex";

  const turkIn = stylex.keyframes({ from: { transform: "translateY(140%)" } });
  const turkOut = stylex.keyframes({ to: { transform: "translateY(140%)" } });
  const s = stylex.create({
    turk: {
      position: "fixed",
      zIndex: 40,
      left: "clamp(8px, 2vw, 24px)",
      bottom: "calc(8px + env(safe-area-inset-bottom))",
      display: "flex",
      alignItems: "flex-end",
      pointerEvents: "none",
      animationName: turkIn,
      animationDuration: ".6s",
      animationTimingFunction: "cubic-bezier(.3,1.5,.6,1)",
    },
    out: {
      animationName: turkOut,
      animationDuration: ".4s",
      animationTimingFunction: "ease-in",
      animationFillMode: "forwards",
    },
    svg: {
      width: "clamp(96px, 11vw, 130px)",
      order: -1,
      pointerEvents: "auto",
      filter: "drop-shadow(0 6px 10px rgba(0,0,0,.3))",
    },
    bubble: {
      pointerEvents: "auto",
      position: "relative",
      maxWidth: "min(320px, calc(100vw - 130px))",
      marginTop: 0,
      marginRight: 0,
      marginLeft: -6,
      marginBottom: { default: 70, [bp.mobile]: 56 },
      paddingTop: 12,
      paddingInline: 14,
      paddingBottom: 10,
      borderTopLeftRadius: "18px",
      borderTopRightRadius: "18px",
      borderBottomRightRadius: "18px",
      borderBottomLeftRadius: "4px",
      backgroundColor: "#fff",
      color: c.ink,
      boxShadow: "0 12px 30px rgba(0,0,0,.3)",
      fontSize: { default: 14, [bp.mobile]: 13 },
      lineHeight: 1.4,
    },
    name: {
      display: "block",
      fontFamily: font.display,
      fontWeight: 400,
      fontSize: 16,
      color: "#1f9e8f",
      paddingRight: 22,
    },
    p: { marginTop: 4, marginBottom: 10, marginInline: 0 },
    row: { display: "flex", gap: 8 },
    btn: { height: 36, paddingInline: 12, fontSize: 14 },
    later: { backgroundColor: "#efe9ff", borderColor: "#efe9ff", color: c.ink },
    x: {
      position: "absolute",
      top: 6,
      right: 6,
      width: 28,
      height: 28,
      borderRadius: "50%",
      color: "#6f63a8",
      fontSize: 14,
    },
    off: {
      display: "block",
      marginTop: 6,
      fontSize: 12,
      color: "#6f63a8",
      textDecoration: "underline",
      paddingBlock: 2,
      paddingInline: 0,
    },
  });
</script>

<script lang="ts">
  import { hideTurk, setTurk, turk } from "../../state/turk.svelte";
  import { toast } from "../../state/ui.svelte";
  import Button from "../ui/Button.svelte";
  import LinkButton from "../ui/LinkButton.svelte";
  import TurkSvg from "./TurkSvg.svelte";

  function off() {
    setTurk(false);
    toast("Turk is off. Turn him back on under New puzzle.");
  }
</script>

{#if turk.shown && turk.quip}
  <div id="turk" {...stylex.attrs(s.turk, turk.leaving && s.out)}>
    <div role="status" aria-live="polite" {...stylex.attrs(s.bubble)}>
      <button id="turkClose" type="button" aria-label="Close" onclick={() => hideTurk()} {...stylex.attrs(s.x)}>
        ✕
      </button>
      <b {...stylex.attrs(s.name)}>Turk the Turtle</b>
      <p id="turkSay" {...stylex.attrs(s.p)}>{turk.quip.say}</p>
      <div {...stylex.attrs(s.row)}>
        <LinkButton href={turk.quip.url} onclick={() => setTimeout(() => hideTurk(), 300)} xstyle={s.btn}>
          {turk.quip.label}
        </LinkButton>
        <Button id="turkLater" onclick={() => hideTurk()} xstyle={[s.btn, s.later]}>Later</Button>
      </div>
      <button id="turkOff" type="button" onclick={off} {...stylex.attrs(s.off)}>Turn off Turk</button>
    </div>
    <TurkSvg xstyle={s.svg} onclick={() => hideTurk()} />
  </div>
{/if}
