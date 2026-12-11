<!-- A topic pack: tap to add every topic in it to the save list. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    pack: {
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-start",
      gap: 2,
      paddingBlock: 10,
      paddingInline: 12,
      borderRadius: 14,
      backgroundColor: "rgba(255,255,255,.07)",
      borderWidth: 2,
      borderStyle: "solid",
      borderColor: "rgba(255,255,255,.12)",
      textAlign: "left",
    },
    on: { borderColor: c.accent, backgroundColor: "rgba(255,210,63,.13)" },
    e: { fontSize: 22 },
    b: { fontSize: 15 },
    small: { fontSize: 12, color: c.mute },
    have: { color: c.lime, fontWeight: 700 },
  });
</script>

<script lang="ts">
  import { KB_PIC, KB_TEXT, libKey } from "../../library";
  import { fmtMB } from "../../util";

  type Pack = { id: string; e: string; name: string; t: string[] };
  let { pack, on, have, onclick }: { pack: Pack; on: boolean; have: Set<string>; onclick: () => void } = $props();
  const got = $derived(pack.t.filter(x => have.has(libKey(x))).length);
</script>

<button type="button" aria-pressed={on} {onclick} {...stylex.attrs(s.pack, on && s.on)}>
  <span {...stylex.attrs(s.e)}>{pack.e}</span><b {...stylex.attrs(s.b)}>{pack.name}</b>
  <small {...stylex.attrs(s.small)}>
    {pack.t.length} topics · about {fmtMB(pack.t.length * (KB_TEXT + KB_PIC) * 1e3)}
  </small>
  {#if got}<small {...stylex.attrs(s.small, s.have)}>✓ {got}/{pack.t.length} saved</small>{/if}
</button>
