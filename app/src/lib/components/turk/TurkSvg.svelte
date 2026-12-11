<!-- Turk the Turtle: bobs, nods and blinks. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";

  const bob = stylex.keyframes({ "50%": { transform: "translateY(-4px)" } });
  const nod = stylex.keyframes({ "50%": { transform: "rotate(-6deg)" } });
  const blink = stylex.keyframes({
    "0%, 46%, 50%, 100%": { transform: "scaleY(1)" },
    "48%": { transform: "scaleY(.1)" },
  });
  const s = stylex.create({
    svg: {
      display: "block",
      flex: "none",
      animationName: bob,
      animationDuration: "2.4s",
      animationTimingFunction: "ease-in-out",
      animationIterationCount: "infinite",
    },
    head: {
      transformOrigin: "240px 200px",
      animationName: nod,
      animationDuration: "2.4s",
      animationTimingFunction: "ease-in-out",
      animationIterationCount: "infinite",
    },
    eye: {
      transformOrigin: "322px 144px",
      animationName: blink,
      animationDuration: "4s",
      animationIterationCount: "infinite",
    },
  });
</script>

<script lang="ts">
  import type { StyleXStyles } from "@stylexjs/stylex";

  let { xstyle, onclick }: { xstyle?: StyleXStyles; onclick?: () => void } = $props();
  // unique per instance, so two Turks on one page never share a clip path
  const uid = $props.id();
  const clip = `turk-shell-${uid}`;
</script>

<svg viewBox="0 0 400 310" aria-hidden="true" {onclick} {...stylex.attrs(s.svg, xstyle)}>
  <defs>
    <!-- Clip path to keep shell details cleanly inside the dome -->
    <clipPath id={clip}>
      <path d="M 68 206 C 64 128, 112 80, 172 80 C 230 80, 268 128, 264 202 C 220 214, 112 216, 68 206 Z" />
    </clipPath>
  </defs>

  <!-- Soft Ground Shadow -->
  <ellipse cx="182" cy="274" rx="118" ry="12" fill="#1D353A" opacity="0.1" />

  <!-- Far Rear Leg -->
  <path
    d="M 124 214 C 120 232, 120 252, 126 262 C 133 268, 152 268, 158 260 C 162 250, 158 230, 152 214 Z"
    fill="#2EB850"
    stroke="#1D353A"
    stroke-width="5"
    stroke-linejoin="round"
  />

  <!-- Far Front Leg -->
  <path
    d="M 232 214 C 228 232, 230 252, 236 262 C 243 268, 262 268, 268 260 C 272 250, 268 230, 260 214 Z"
    fill="#2EB850"
    stroke="#1D353A"
    stroke-width="5"
    stroke-linejoin="round"
  />

  <!-- Cute Tail -->
  <path
    d="M 76 206 C 54 206, 40 214, 42 222 C 44 230, 62 228, 84 220 Z"
    fill="#42D664"
    stroke="#1D353A"
    stroke-width="5"
    stroke-linejoin="round"
  />

  <!-- Underbelly (Plastron) -->
  <path
    d="M 82 210 Q 168 234 252 208 L 244 220 Q 168 240 90 220 Z"
    fill="#DDF3C8"
    stroke="#1D353A"
    stroke-width="5"
    stroke-linejoin="round"
  />

  <!-- Neck & Friendly Head -->
  <g id="head-and-neck" {...stylex.attrs(s.head)}>
    <path
      d="M 234 176
             C 256 168, 266 142, 278 124
             C 295 102, 336 104, 351 130
             C 363 152, 358 178, 334 186
             C 316 192, 298 186, 290 198
             C 280 214, 262 220, 238 214 Z"
      fill="#42D664"
      stroke="#1D353A"
      stroke-width="5"
      stroke-linejoin="round"
    />

    <!-- Subtle Head Highlight -->
    <path
      d="M 294 118 C 310 112, 330 115, 340 126"
      fill="none"
      stroke="#85F09E"
      stroke-width="5"
      stroke-linecap="round"
      opacity="0.7"
    />

    <!-- Friendly Eye -->
    <g {...stylex.attrs(s.eye)}>
      <ellipse cx="322" cy="144" rx="10" ry="12" fill="#FFFFFF" stroke="#1D353A" stroke-width="3.5" />
      <circle cx="324" cy="144" r="5.5" fill="#1D353A" />
      <circle cx="326.5" cy="140.5" r="2.2" fill="#FFFFFF" />
    </g>

    <!-- Cute Cheek Blush -->
    <ellipse cx="310" cy="164" rx="7" ry="4" fill="#FF85A1" opacity="0.45" />

    <!-- Nostril & Cheerful Smile -->
    <circle cx="348" cy="146" r="2" fill="#1D353A" />
    <path d="M 326 170 Q 340 175 352 162" fill="none" stroke="#1D353A" stroke-width="4" stroke-linecap="round" />
  </g>

  <!-- Near Rear Leg -->
  <g id="rear-leg">
    <path
      d="M 100 212 C 95 234, 96 256, 102 268 C 110 275, 134 275, 140 266 C 145 256, 142 232, 136 212 Z"
      fill="#42D664"
      stroke="#1D353A"
      stroke-width="5"
      stroke-linejoin="round"
    />
    <!-- Subtle Toe Lines -->
    <path
      d="M 122 271 Q 123 264 125 270 M 131 269 Q 132 263 134 268"
      fill="none"
      stroke="#1D353A"
      stroke-width="3"
      stroke-linecap="round"
    />
  </g>

  <!-- Near Front Leg -->
  <g id="front-leg">
    <path
      d="M 208 212 C 204 234, 204 256, 210 268 C 218 275, 242 275, 248 266 C 252 256, 248 232, 240 212 Z"
      fill="#42D664"
      stroke="#1D353A"
      stroke-width="5"
      stroke-linejoin="round"
    />
    <!-- Subtle Toe Lines -->
    <path
      d="M 230 271 Q 231 264 233 270 M 239 269 Q 240 263 242 268"
      fill="none"
      stroke="#1D353A"
      stroke-width="3"
      stroke-linecap="round"
    />
  </g>

  <!-- Light Blue Shell -->
  <g id="shell">
    <!-- Base Shell Dome -->
    <path
      d="M 68 206 C 64 128, 112 80, 172 80 C 230 80, 268 128, 264 202 C 220 214, 112 216, 68 206 Z"
      fill="#7DD3FC"
    />

    <!-- Clipped Shell Highlights & Scute Pattern -->
    <g clip-path="url(#{clip})">
      <!-- Top Soft Highlight -->
      <path d="M 90 124 C 118 88, 186 80, 230 108 C 200 98, 134 102, 90 124 Z" fill="#CFEFFF" />

      <!-- Lower Subtle Shadow -->
      <path d="M 64 186 Q 168 204 268 184 L 270 216 L 62 216 Z" fill="#5AC2F5" opacity="0.45" />

      <!-- Clean Scute Lines -->
      <g fill="none" stroke="#46B3E8" stroke-width="3.5" stroke-linecap="round">
        <path d="M 78 148 Q 168 128 256 146" />
        <path d="M 136 88 Q 128 112 134 136" />
        <path d="M 206 88 Q 214 112 208 136" />
        <path d="M 134 136 Q 126 168 128 202" />
        <path d="M 208 136 Q 216 168 214 202" />
      </g>
    </g>

    <!-- Shell Dome Outline -->
    <path
      d="M 68 206 C 64 128, 112 80, 172 80 C 230 80, 268 128, 264 202"
      fill="none"
      stroke="#1D353A"
      stroke-width="5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />

    <!-- Small Hot Pink Heart on Back of Shell Near Rear Leg -->
    <g transform="translate(100, 178) rotate(-14)">
      <path
        d="M 0 9 C -4 5, -13 0, -13 -6 C -13 -11, -7 -14, -2 -10 C -1 -9, 0 -8, 0 -7 C 0 -8, 1 -9, 2 -10 C 7 -14, 13 -11, 13 -6 C 13 0, 4 5, 0 9 Z"
        fill="#FF1E8A"
        stroke="#1D353A"
        stroke-width="2.5"
        stroke-linejoin="round"
      />
      <!-- Tiny Gloss Highlight on Heart -->
      <ellipse cx="-6" cy="-7" rx="2.2" ry="1.3" transform="rotate(-25 -6 -7)" fill="#FF9ED0" />
    </g>

    <!-- Shell Rim -->
    <path
      d="M 62 204 C 58 197, 64 193, 74 195 C 126 205, 208 205, 258 195 C 268 193, 272 200, 266 206 C 214 220, 114 220, 62 204 Z"
      fill="#56B9F2"
      stroke="#1D353A"
      stroke-width="5"
      stroke-linejoin="round"
    />
  </g>
</svg>
