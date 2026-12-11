<!-- Every saved topic (starred first), with a filter and bulk remove buttons. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";

  const s = stylex.create({
    lab: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginTop: 20 },
    filter: {
      width: 140,
      height: 34,
      borderRadius: 10,
      borderWidth: 1.5,
      borderStyle: "solid",
      borderColor: "rgba(255,255,255,.2)",
      backgroundColor: "rgba(0,0,0,.25)",
      paddingInline: 10,
      color: "#fff",
      font: "inherit",
      fontSize: 13,
      textTransform: "none",
      letterSpacing: 0,
    },
    ul: { gap: 4, maxHeight: 280 },
    clear: { display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 10 },
    clearBtn: { height: 36, fontSize: 13 },
  });
</script>

<script lang="ts">
  import { libKey } from "../../library";
  import { dl, remove, removeAll, removeUnstarred, togglePinDl } from "../../state/downloads.svelte";
  import Button from "../ui/Button.svelte";
  import Label from "../ui/Label.svelte";
  import SavedRow from "./SavedRow.svelte";
  import { list } from "./list";

  const sorted = $derived(
    [...dl.all].sort((x, y) => Number(!!y.pinned) - Number(!!x.pinned) || x.title.localeCompare(y.title)),
  );
  const rows = $derived.by(() => {
    const f = libKey(dl.filter);
    return sorted.filter(r => !f || r.key.includes(f));
  });
</script>

<Label xstyle={s.lab}>
  <span>Saved topics <span id="savedCount">{dl.all.length ? `(${dl.all.length})` : ""}</span></span>
  <input
    id="dlFilter"
    placeholder="Filter"
    aria-label="Filter saved topics"
    bind:value={dl.filter}
    {...stylex.attrs(s.filter)}
  />
</Label>
<ul id="dlList" {...stylex.attrs(list.ul, s.ul)}>
  {#each rows as r (r.key)}
    <SavedRow topic={r} onpin={() => togglePinDl(r.key)} onremove={() => remove(r.key)} />
  {:else}
    <li {...stylex.attrs(list.empty)}>
      {dl.all.length ? "No matches." : "Nothing saved yet. Every topic you play is saved automatically."}
    </li>
  {/each}
</ul>
<div {...stylex.attrs(s.clear)}>
  <Button id="clearAuto" onclick={removeUnstarred} xstyle={s.clearBtn}>Remove unstarred</Button>
  <Button id="clearAll" onclick={removeAll} xstyle={s.clearBtn}>Remove all</Button>
</div>
