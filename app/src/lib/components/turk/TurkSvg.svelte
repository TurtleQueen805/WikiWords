<!-- Turk the Turtle: bobs, nods and blinks. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";

  const bob = stylex.keyframes({ "50%": { transform: "translateY(-4px)" } });
  const nod = stylex.keyframes({ "50%": { transform: "rotate(-6deg)" } });
  const blink = stylex.keyframes({ "0%, 46%, 50%, 100%": { transform: "scaleY(1)" }, "48%": { transform: "scaleY(.1)" } });
  const s = stylex.create({
    svg: { display: "block", flex: "none", animationName: bob, animationDuration: "2.4s", animationTimingFunction: "ease-in-out", animationIterationCount: "infinite" },
    head: { transformOrigin: "100px 56px", animationName: nod, animationDuration: "2.4s", animationTimingFunction: "ease-in-out", animationIterationCount: "infinite" },
    eyes: { transformOrigin: "101px 46px", animationName: blink, animationDuration: "4s", animationIterationCount: "infinite" },
  });
</script>

<script lang="ts">
  import type { StyleXStyles } from "@stylexjs/stylex";

  let { xstyle, onclick }: { xstyle?: StyleXStyles; onclick?: () => void } = $props();
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (tapping Turk is a shortcut; the bubble has real buttons) -->
<svg viewBox="0 0 120 100" aria-hidden="true" {onclick} {...stylex.attrs(s.svg, xstyle)}>
  <ellipse cx="60" cy="92" rx="40" ry="5" fill="rgba(0,0,0,.18)" />
  <ellipse cx="30" cy="80" rx="10" ry="7" fill="#5fcf6a" /><ellipse cx="80" cy="82" rx="10" ry="7" fill="#5fcf6a" />
  <path d="M18 74c0-26 18-42 40-42s40 16 40 42z" fill="#1f9e8f" />
  <path d="M18 74c0-26 18-42 40-42s40 16 40 42z" fill="none" stroke="#14706a" stroke-width="3" />
  <path d="M58 38l11 7v12l-11 7-11-7V45zM36 52l9 5v10l-9 5-9-5V57zM80 52l9 5v10l-9 5-9-5V57z" fill="#2fc0ad" stroke="#14706a" stroke-width="2" />
  <rect x="16" y="70" width="84" height="8" rx="4" fill="#ffd23f" />
  <g {...stylex.attrs(s.head)}>
    <circle cx="100" cy="50" r="17" fill="#5fcf6a" />
    <path d="M86 58c6 4 22 4 28-2" stroke="#2e8f3e" stroke-width="2.5" fill="none" stroke-linecap="round" />
    <g {...stylex.attrs(s.eyes)}>
      <circle cx="95" cy="46" r="5.5" fill="#fff" /><circle cx="107" cy="46" r="5.5" fill="#fff" />
      <circle cx="96" cy="47" r="3" fill="#1b1145" /><circle cx="108" cy="47" r="3" fill="#1b1145" />
      <circle cx="97" cy="45.5" r="1" fill="#fff" /><circle cx="109" cy="45.5" r="1" fill="#fff" />
    </g>
    <circle cx="90" cy="54" r="3" fill="#ff8fbf" opacity=".6" />
    <path d="M86 38c4-8 24-10 30 0" stroke="#ff4fa3" stroke-width="5" fill="none" stroke-linecap="round" />
    <path d="M116 38l7-4M116 39l6 3" stroke="#ff4fa3" stroke-width="3.5" stroke-linecap="round" />
  </g>
</svg>
