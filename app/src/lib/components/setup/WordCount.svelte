<!-- "How many words?": a slider with sticky checkpoints (values within 1 snap to them, with a tiny buzz). -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { CHECKPOINTS, COUNT_MAX, COUNT_MIN } from "../../constants";
  import { c, font } from "../../styles/tokens.stylex";

  const s = stylex.create({
    head: { display: "flex", alignItems: "baseline", justifyContent: "space-between" },
    big: { fontFamily: font.display, fontSize: 30, letterSpacing: 0, color: c.accent, lineHeight: 1 },
    slider: { position: "relative", paddingTop: 4, paddingInline: 10, paddingBottom: 40 },
    range: {
      appearance: "none",
      width: "100%",
      height: 12,
      borderRadius: 99,
      margin: 0,
      cursor: "pointer",
      backgroundColor: "transparent",
      "::-webkit-slider-thumb": {
        appearance: "none",
        width: 30,
        height: 30,
        borderRadius: "50%",
        backgroundColor: c.accent,
        borderWidth: "4px",
        borderStyle: "solid",
        borderColor: "#fff",
        boxShadow: "0 3px 10px rgba(0,0,0,.4)",
      },
      "::-moz-range-thumb": {
        width: 24,
        height: 24,
        borderRadius: "50%",
        backgroundColor: c.accent,
        borderWidth: "4px",
        borderStyle: "solid",
        borderColor: "#fff",
        boxShadow: "0 3px 10px rgba(0,0,0,.4)",
      },
    },
    fill: (p: string) => ({
      backgroundImage: `linear-gradient(90deg, ${c.cyan}, ${c.pink} ${p}, rgba(255,255,255,.14) ${p})`,
    }),
    ticks: { position: "absolute", left: 10, right: 10, top: 22, height: 30 },
    tick: {
      position: "absolute",
      transform: "translateX(-50%)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 2,
      fontSize: 11,
      fontWeight: 800,
      color: c.mute,
      paddingBlock: 0,
      paddingInline: 2,
      "::before": { content: '""', width: 4, height: 8, borderRadius: 2, backgroundColor: "rgba(255,255,255,.35)" },
    },
    tickOn: { color: c.accent, "::before": { backgroundColor: c.accent } },
    at: (left: string) => ({ left }),
    info: { fontSize: 13, color: c.mute, marginTop: 4, textAlign: "center" },
  });
  const pos = (v: number) => ((v - COUNT_MIN) / (COUNT_MAX - COUNT_MIN)) * 100 + "%";
</script>

<script lang="ts">
  import { cfg } from "../../puzzle";
  import { game } from "../../state/game.svelte";
  import { countChanged } from "../../state/setup.svelte";
  import Label from "../ui/Label.svelte";

  const L = $derived(cfg(game.count));
  let lastSnap: number | null = null;
  function setCount(v: number) {
    const cp = CHECKPOINTS.find(x => Math.abs(x.v - v) <= 1);
    if (cp) {
      v = cp.v;
      if (lastSnap !== v) navigator.vibrate?.(8);
    }
    lastSnap = cp ? v : null;
    if (v === game.count) return;
    game.count = v;
    countChanged();
  }
</script>

<Label xstyle={s.head}>
  <label for="cnt">How many words?</label> <span id="cntBig" {...stylex.attrs(s.big)}>{game.count}</span>
</Label>
<div {...stylex.attrs(s.slider)}>
  <input
    type="range"
    id="cnt"
    min={COUNT_MIN}
    max={COUNT_MAX}
    step="1"
    value={game.count}
    oninput={e => {
      setCount(+e.currentTarget.value);
      e.currentTarget.value = String(game.count);
    }}
    {...stylex.attrs(s.range, s.fill(pos(game.count)))}
  />
  <div id="ticks" {...stylex.attrs(s.ticks)}>
    {#each CHECKPOINTS as cp (cp.v)}
      <button
        type="button"
        onclick={() => setCount(cp.v)}
        {...stylex.attrs(s.tick, cp.v === game.count && s.tickOn, s.at(pos(cp.v)))}
      >
        {cp.v}<span>{cp.name}</span>
      </button>
    {/each}
  </div>
</div>
<div id="cntInfo" {...stylex.attrs(s.info)}>{L.name} · {L.n}×{L.n} grid · {L.dirText}</div>
