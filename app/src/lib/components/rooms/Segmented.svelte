<!-- A row of radio buttons, each with a small caption ("🤝 Co-op / Find them together"). -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    seg: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 },
    three: { gridTemplateColumns: "repeat(3, 1fr)" },
    btn: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      paddingBlock: 8,
      paddingInline: 4,
      borderRadius: 12,
      backgroundColor: "rgba(255,255,255,.08)",
      borderWidth: 1.5,
      borderStyle: "solid",
      borderColor: "rgba(255,255,255,.18)",
      fontWeight: 800,
    },
    on: { backgroundColor: "rgba(61,224,255,.18)", borderColor: c.cyan },
    cap: { fontSize: 11, fontWeight: 600, color: c.mute },
  });
</script>

<script lang="ts" generics="T extends string">
  type Option = { value: T; label: string; caption: string };
  type Props = {
    id: string;
    label: string;
    options: Option[];
    value: T;
    onpick: (v: T) => void;
    dataKey: "m" | "n" | "d";
  };
  let { id, label, options, value, onpick, dataKey }: Props = $props();
</script>

<div {id} role="radiogroup" aria-label={label} {...stylex.attrs(s.seg, options.length === 3 && s.three)}>
  {#each options as o (o.value)}
    <button
      type="button"
      role="radio"
      aria-checked={o.value === value}
      data-m={dataKey === "m" ? o.value : undefined}
      data-n={dataKey === "n" ? o.value : undefined}
      data-d={dataKey === "d" ? o.value : undefined}
      onclick={() => onpick(o.value)}
      {...stylex.attrs(s.btn, o.value === value && s.on)}
    >
      {o.label}<span {...stylex.attrs(s.cap)}>{o.caption}</span>
    </button>
  {/each}
</div>
