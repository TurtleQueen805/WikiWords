<!-- Sticks to the bottom of Downloads: include pictures, what's picked, Save, and progress while saving. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    bar: {
      position: "sticky",
      bottom: -28,
      marginTop: 14,
      marginInline: -4,
      marginBottom: 0,
      padding: 10,
      borderRadius: 16,
      backgroundColor: "#2b1a70",
      borderWidth: 1.5,
      borderStyle: "solid",
      borderColor: "rgba(255,255,255,.16)",
      display: "flex",
      flexWrap: "wrap",
      rowGap: "8px",
      columnGap: "12px",
      alignItems: "center",
      zIndex: 2,
    },
    pics: { display: "flex", gap: 6, alignItems: "center", fontSize: 13, fontWeight: 600 },
    box: { width: 18, height: 18, accentColor: c.accent, flex: "none" },
    sum: { flex: 1, fontSize: 13, color: c.mute, minWidth: 140 },
    prog: { flexBasis: "100%", display: "flex", gap: 10, alignItems: "center" },
    track: { flex: 1, height: 12, backgroundColor: "rgba(255,255,255,.12)" },
    txt: { fontSize: 13, fontWeight: 700, whiteSpace: "nowrap" },
    stop: { height: 34, paddingInline: 12 },
  });
</script>

<script lang="ts">
  import { dl, saveAll, stopSaving, summary } from "../../state/downloads.svelte";
  import { ui } from "../../state/ui.svelte";
  import Button from "../ui/Button.svelte";
  import ProgressBar from "../ui/ProgressBar.svelte";

  const n = $derived(dl.todo.length);
</script>

<div id="dlBar" {...stylex.attrs(s.bar)}>
  <label {...stylex.attrs(s.pics)}>
    <input type="checkbox" id="dlPics" bind:checked={dl.pics} {...stylex.attrs(s.box)} /> Include pictures
  </label>
  <span id="dlSum" {...stylex.attrs(s.sum)}>{summary()}</span>
  <Button id="dlGo" variant="pink" disabled={!n || dl.running || !ui.online} onclick={saveAll}>
    {n ? `Save ${n}` : "Save"}
  </Button>
  {#if dl.running}
    <div id="dlProg" {...stylex.attrs(s.prog)}>
      <ProgressBar pct={dl.total ? (dl.done / dl.total) * 100 : 0} xstyle={s.track} />
      <span id="progTxt" {...stylex.attrs(s.txt)}>{dl.done}/{dl.total}{dl.fail ? ` · ${dl.fail} skipped` : ""}</span>
      <Button id="dlCancel" onclick={stopSaving} xstyle={s.stop}>Stop</Button>
    </div>
  {/if}
</div>
