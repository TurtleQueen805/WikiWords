<!-- Search Wikipedia and tick topics to save. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";

  const s = stylex.create({ res: { marginTop: 8, gap: 6, maxHeight: 260 } });
</script>

<script lang="ts">
  import { libKey } from "../../library";
  import { dl, searchDl, togglePick } from "../../state/downloads.svelte";
  import Label from "../ui/Label.svelte";
  import SearchForm from "../ui/SearchForm.svelte";
  import ResultRow from "./ResultRow.svelte";
  import { list } from "./list";

  let q = $state("");
</script>

<Label>Find a topic</Label>
<SearchForm
  id="dlQ"
  bind:value={q}
  placeholder="Search Wikipedia"
  label="Search Wikipedia"
  button="Search"
  enterkeyhint="search"
  onsubmit={() => searchDl(q)}
/>
<ul id="dlRes" {...stylex.attrs(list.ul, s.res)}>
  {#if dl.searching === "busy"}<li {...stylex.attrs(list.empty)}>Searching…</li>
  {:else if dl.searching === "error"}<li {...stylex.attrs(list.empty)}>Couldn't reach Wikipedia.</li>
  {:else if dl.results.length}
    {#each dl.results as r (r.title)}
      <ResultRow
        title={r.title}
        snippet={r.snippet || ""}
        saved={dl.have.has(libKey(r.title))}
        checked={dl.picked.has(r.title)}
        onchange={on => togglePick(r.title, on)}
      />
    {/each}
  {:else if q && dl.searched}<li {...stylex.attrs(list.empty)}>No results.</li>{/if}
</ul>
