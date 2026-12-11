<!-- The trading card: holo foil, name, picture, the fact, and its number in the puzzle. Tilt and light
     come from --mx/--my/--rx/--ry, set by holoLight(). -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { font } from "../../styles/tokens.stylex";

  const s = stylex.create({
    tcg: {
      position: "relative",
      width: "100%",
      height: "100%",
      borderTopLeftRadius: "4.5% 3.3%",
      borderTopRightRadius: "4.5% 3.3%",
      borderBottomLeftRadius: "4.5% 3.3%",
      borderBottomRightRadius: "4.5% 3.3%",
      transform: "rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))",
      transformStyle: "preserve-3d",
      overflow: "hidden",
      backgroundColor: "#2a1667",
      boxShadow: "0 30px 60px -10px rgba(0,0,0,.7), 0 0 0 2px rgba(255,255,255,.25), 0 0 40px rgba(185,140,255,.45)",
    },
    // holo foil base: rainbow bands + glitter that slide with the light
    foil: {
      position: "absolute",
      inset: 0,
      filter: "saturate(1.3) brightness(.95)",
      backgroundImage:
        "repeating-linear-gradient(115deg, #ff4fa3 0%, #ffd23f 5%, #8cf56b 10%, #3de0ff 15%, #b98cff 20%, #ff4fa3 25%), radial-gradient(circle at 20% 30%, rgba(255,255,255,.9) 0 1px, transparent 1.6px), linear-gradient(160deg, #4a2bb0, #7a1f7a 55%, #1b1145)",
      backgroundBlendMode: "color-dodge, screen, normal",
      backgroundSize: "300% 300%, 9px 9px, 100% 100%",
      backgroundPosition: "var(--mx, 50%) var(--my, 50%), calc(var(--mx, 50%) * .2) calc(var(--my, 50%) * .2), 0 0",
    },
    glare: {
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      mixBlendMode: "overlay",
      backgroundImage:
        "radial-gradient(circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,.55), rgba(255,255,255,0) 45%)",
    },
    inner: {
      position: "absolute",
      inset: "4.5%",
      display: "flex",
      flexDirection: "column",
      gap: "2.4%",
      color: "#1b1145",
    },
    head: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 6,
      paddingBlock: "2.5%",
      paddingInline: "4%",
      borderRadius: 10,
      backgroundImage: "linear-gradient(90deg, rgba(255,255,255,.92), rgba(255,247,230,.85))",
      boxShadow: "inset 0 0 0 1.5px rgba(122,47,192,.5)",
    },
    name: {
      fontFamily: font.display,
      fontSize: "clamp(17px, 5.4vw, 23px)",
      lineHeight: 1.05,
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
    rar: {
      flex: "none",
      fontSize: 10,
      fontWeight: 800,
      letterSpacing: 1,
      paddingBlock: 3,
      paddingInline: 7,
      borderRadius: 99,
      color: "#fff",
      backgroundImage: "linear-gradient(90deg, #ff4fa3, #b98cff)",
    },
    type: {
      fontSize: 11.5,
      fontWeight: 800,
      letterSpacing: 0.4,
      paddingBlock: "1.6%",
      paddingInline: "4%",
      borderRadius: 8,
      backgroundColor: "rgba(27,17,69,.78)",
      color: "#ffd23f",
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis",
    },
    body: {
      flex: 1,
      minHeight: 0,
      overflow: "hidden",
      display: "flex",
      alignItems: "center",
      paddingBlock: "3.5%",
      paddingInline: "5.5%",
      borderRadius: 10,
      backgroundImage: "linear-gradient(180deg, rgba(255,252,246,.97), rgba(255,246,232,.94))",
      boxShadow: "inset 0 0 0 1.5px rgba(122,47,192,.3), inset 0 2px 6px rgba(122,47,192,.08)",
    },
    // prose-style text: comfortable leading, balanced wrapping, sized to fit the box (see fit.ts)
    text: {
      margin: 0,
      width: "100%",
      fontSize: 15,
      lineHeight: 1.55,
      fontWeight: 500,
      letterSpacing: "-.005em",
      color: "#2e2266",
      textWrap: "pretty",
      hyphens: "auto",
      overflowWrap: "break-word",
      fontFeatureSettings: '"kern", "liga"',
      WebkitFontSmoothing: "antialiased",
      textRendering: "optimizeLegibility",
      "::first-letter": { fontWeight: 800, color: "#7a2fc0" },
    },
    foot: {
      display: "flex",
      justifyContent: "space-between",
      fontSize: 10,
      fontWeight: 800,
      letterSpacing: 0.8,
      color: "#fff",
      textTransform: "uppercase",
      paddingBlock: 0,
      paddingInline: "2%",
      textShadow: "0 1px 2px rgba(0,0,0,.5)",
    },
  });
</script>

<script lang="ts">
  import CardArt from "./CardArt.svelte";
  import { fitCardText } from "./fit";

  type Props = { name: string; type: string; no: string; text: string; img: string; el?: HTMLElement };
  let { name, type, no, text, img, el = $bindable() }: Props = $props();
  const full = $derived(
    String(text || "")
      .replace(/\s+/g, " ")
      .trim(),
  );
  // fit the fact into the text box now, on resize, and once the card font has loaded
  function fitText(body: HTMLElement) {
    const p = body.firstElementChild as HTMLElement;
    let live = true;
    const fit = () => {
      if (live) fitCardText(body, p, full);
    };
    fit();
    addEventListener("resize", fit);
    document.fonts?.ready.then(fit);
    return () => {
      live = false;
      removeEventListener("resize", fit);
    };
  }
</script>

<div bind:this={el} {...stylex.attrs(s.tcg)}>
  <div {...stylex.attrs(s.foil)}></div>
  <div {...stylex.attrs(s.inner)}>
    <div {...stylex.attrs(s.head)}>
      <span id="tcgName" {...stylex.attrs(s.name)}>{name}</span><span {...stylex.attrs(s.rar)}>✦ RARE</span>
    </div>
    <CardArt src={img} letter={name[0]?.toUpperCase() || ""} />
    <div {...stylex.attrs(s.type)}>{type}</div>
    <div {@attach fitText} {...stylex.attrs(s.body)}><p {...stylex.attrs(s.text)}></p></div>
    <div {...stylex.attrs(s.foot)}><span>WikiWords</span><span>{no}</span></div>
  </div>
  <div {...stylex.attrs(s.glare)}></div>
</div>
