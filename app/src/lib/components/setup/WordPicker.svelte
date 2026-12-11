<!-- The words found in the article: tap to swap them in or out, add your own, then play. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    note: { textTransform: "none", letterSpacing: 0, fontWeight: 600 },
    pick: { display: "flex", flexWrap: "wrap", gap: 6, maxHeight: 150, overflow: "auto", padding: 2 },
    word: {
      height: 34,
      paddingInline: 10,
      borderRadius: 10,
      backgroundColor: "rgba(255,255,255,.06)",
      borderWidth: 1.5,
      borderStyle: "dashed",
      borderColor: "rgba(255,255,255,.25)",
      fontWeight: 600,
      fontSize: 13,
      color: c.mute,
    },
    on: { backgroundColor: "rgba(61,224,255,.18)", borderStyle: "solid", borderColor: c.cyan, color: "#fff" },
    add: { display: "flex", gap: 8, marginTop: 8 },
    input: {
      flex: 1,
      height: 40,
      borderRadius: 12,
      borderWidth: 2,
      borderStyle: "solid",
      borderColor: "rgba(255,255,255,.2)",
      backgroundColor: "rgba(0,0,0,.25)",
      paddingInline: 12,
    },
    addBtn: { height: 40 },
    play: { display: "flex", justifyContent: "flex-end", marginTop: 18 },
    playBtn: { height: 54, fontSize: 19, paddingInline: 28 },
  });
</script>

<script lang="ts">
  import { addOwn, startPlay, toggleWord, type Pending } from "../../state/setup.svelte";
  import Button from "../ui/Button.svelte";
  import Label from "../ui/Label.svelte";

  let { pending }: { pending: Pending } = $props();
  let wrap: HTMLElement,
    playBtn = $state<HTMLButtonElement>();
  let own = $state("");
  const n = $derived(pending.sel.size);
  // a new word list: bring it into view and get ready to play
  $effect(() => {
    void pending;
    playBtn?.focus({ preventScroll: true });
    wrap.scrollIntoView({ block: "nearest", behavior: "smooth" });
  });
  function add() {
    if (addOwn(own)) own = "";
  }
</script>

<div id="pickWrap" bind:this={wrap}>
  <Label>Words in your puzzle <span {...stylex.attrs(s.note)}>(tap to swap)</span></Label>
  <div id="pick" {...stylex.attrs(s.pick)}>
    {#each pending.cand as w (w)}
      <button
        type="button"
        aria-pressed={pending.sel.has(w)}
        onclick={() => toggleWord(w)}
        {...stylex.attrs(s.word, pending.sel.has(w) && s.on)}
      >
        {w}
      </button>
    {/each}
  </div>
  <div {...stylex.attrs(s.add)}>
    <input
      id="addIn"
      placeholder="Add your own word"
      maxlength="20"
      aria-label="Add your own word"
      bind:value={own}
      onkeydown={e => {
        if (e.key === "Enter") {
          e.preventDefault();
          add();
        }
      }}
      {...stylex.attrs(s.input)}
    />
    <Button id="addBtn" onclick={add} xstyle={s.addBtn}>Add</Button>
  </div>
  <div {...stylex.attrs(s.play)}>
    <Button id="playBtn" variant="pink" bind:el={playBtn} disabled={n < 3} onclick={startPlay} xstyle={s.playBtn}>
      Play with {n} words ▶
    </Button>
  </div>
</div>
