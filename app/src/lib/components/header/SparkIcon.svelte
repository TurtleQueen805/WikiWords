<!-- The New puzzle sparkle, in a purple gradient. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";

  const s = stylex.create({ spark: { width: "1.15em", height: "1.15em", flex: "none" } });
</script>

<svg viewBox="0 0 24 24" aria-hidden="true" {...stylex.attrs(s.spark)}>
  <defs>
    <linearGradient id="sparkG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#4a2bb0" /><stop offset=".55" stop-color="#7a2fc0" /><stop
        offset="1"
        stop-color="#b0308f"
      />
    </linearGradient>
  </defs>
  <path
    fill="url(#sparkG)"
    d="M10 2c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7zM19 13c.3 2.3 1.2 3.2 3.5 3.5-2.3.3-3.2 1.2-3.5 3.5-.3-2.3-1.2-3.2-3.5-3.5 2.3-.3 3.2-1.2 3.5-3.5zM18.5 1.5c.2 1.4.8 2 2.2 2.2-1.4.2-2 .8-2.2 2.2-.2-1.4-.8-2-2.2-2.2 1.4-.2 2-.8 2.2-2.2z"
  />
</svg>
