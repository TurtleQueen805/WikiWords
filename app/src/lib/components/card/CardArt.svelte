<!-- The card's picture. Photos close to the frame's shape fill it (with a slow drift); others sit whole
     on a blurred copy of themselves. No picture: the word's first letter. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { font } from "../../styles/tokens.stylex";

  const kenburns = stylex.keyframes({
    from: { transform: "scale(1)" },
    to: { transform: "scale(1.07) translate(1%, -1%)" },
  });
  const sweep = stylex.keyframes({
    "0%": { transform: "translateX(-70%)" },
    "55%, 100%": { transform: "translateX(70%)" },
  });
  const twinkle = stylex.keyframes({ "50%": { opacity: 0.15, backgroundPosition: "3px 2px, 14px 10px" } });
  const s = stylex.create({
    art: {
      position: "relative",
      flexGrow: "0",
      flexShrink: "0",
      flexBasis: "40%",
      borderRadius: 8,
      overflow: "hidden",
      backgroundColor: "#1b1145",
      boxShadow: "inset 0 0 0 3px rgba(255,255,255,.75), 0 4px 10px rgba(0,0,0,.35)",
    },
    img: {
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      objectFit: "contain",
      objectPosition: "50% 50%",
    },
    cover: {
      objectFit: "cover",
      objectPosition: "50% 35%",
      animationName: kenburns,
      animationDuration: "12s",
      animationTimingFunction: "ease-in-out",
      animationIterationCount: "infinite",
      animationDirection: "alternate",
    },
    fill: {
      position: "absolute",
      inset: "-12%",
      backgroundPosition: "center",
      backgroundSize: "cover",
      backgroundRepeat: "no-repeat",
      filter: "blur(14px) saturate(1.3) brightness(.75)",
      transform: "scale(1.1)",
    },
    fillImg: (url: string) => ({ backgroundImage: url }),
    ph: {
      position: "absolute",
      inset: 0,
      display: "grid",
      placeItems: "center",
      fontFamily: font.display,
      fontSize: 56,
      color: "#fff",
      backgroundImage: "radial-gradient(circle at 30% 30%, #ff4fa3, #7a2fc0 60%, #1b1145)",
    },
    sweep: {
      position: "absolute",
      inset: "-20%",
      mixBlendMode: "screen",
      animationName: sweep,
      animationDuration: "3.2s",
      animationTimingFunction: "ease-in-out",
      animationIterationCount: "infinite",
      backgroundImage:
        "linear-gradient(105deg, transparent 40%, rgba(255,255,255,.55) 48%, rgba(173,240,255,.4) 52%, transparent 60%)",
    },
    spark: {
      position: "absolute",
      inset: 0,
      mixBlendMode: "screen",
      opacity: 0.5,
      animationName: twinkle,
      animationDuration: "1.6s",
      animationTimingFunction: "steps(2)",
      animationIterationCount: "infinite",
      backgroundImage:
        "radial-gradient(circle, #fff 0 1px, transparent 2px), radial-gradient(circle, #fff 0 1px, transparent 1.8px)",
      backgroundPosition: "0 0, 11px 7px",
      backgroundSize: "23px 19px, 31px 27px",
    },
  });
</script>

<script lang="ts">
  let { src, letter }: { src: string; letter: string } = $props();
  let art: HTMLElement;
  let loaded = $state(""),
    cover = $state(false);
  function onload(e: Event) {
    const img = e.currentTarget as HTMLImageElement,
      r = art.getBoundingClientRect(),
      ia = img.naturalWidth / img.naturalHeight,
      fa = r.width / r.height || 1.4;
    // fill the frame only if that crops less than about a fifth of the photo
    cover = Math.min(ia, fa) / Math.max(ia, fa) > 0.8;
    loaded = src;
  }
  const ready = $derived(!!src && loaded === src);
</script>

<div bind:this={art} {...stylex.attrs(s.art)}>
  {#if ready && !cover}<div {...stylex.attrs(s.fill, s.fillImg(`url("${src.replace(/"/g, "%22")}")`))}></div>{/if}
  {#if src}<img
      {src}
      alt=""
      crossorigin="anonymous"
      hidden={!ready}
      {onload}
      {...stylex.attrs(s.img, cover && s.cover)}
    />{/if}
  {#if !ready}<div {...stylex.attrs(s.ph)}>{letter}</div>{/if}
  <div {...stylex.attrs(s.sweep)}></div>
  <div {...stylex.attrs(s.spark)}></div>
</div>
