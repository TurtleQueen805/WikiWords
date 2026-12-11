<!-- "Find these": the word list and progress. On phones it docks above the footer as a sheet:
     closed, a row of big chips peeks out; pull the tab up (or tap it) to see every word. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    words: { flex: 1, minHeight: 0, display: "flex", flexDirection: "column" },
    h2: {
      marginTop: 0,
      marginBottom: 10,
      marginInline: 0,
      fontSize: 13,
      letterSpacing: 1.5,
      textTransform: "uppercase",
      color: c.mute,
      display: "flex",
      justifyContent: "space-between",
    },
    progress: { marginTop: 12 },
    themedBar: { backgroundImage: "none", backgroundColor: c.accent },
    big: { flex: "none" },
    sheet: {
      position: "absolute",
      zIndex: 2,
      left: 0,
      right: 0,
      bottom: "calc(100% - 1px)",
      margin: 0,
      paddingTop: 0,
      paddingInline: 12,
      paddingBottom: 6,
      borderWidth: 1.5,
      borderStyle: "solid",
      borderColor: c.line,
      borderBottomWidth: 0,
      borderTopLeftRadius: "22px",
      borderTopRightRadius: "22px",
      borderBottomRightRadius: "0",
      borderBottomLeftRadius: "0",
      backgroundImage:
        "linear-gradient(var(--th-foot, color-mix(in srgb, var(--bg) 55%, transparent)), var(--th-foot, color-mix(in srgb, var(--bg) 55%, transparent)))",
      backgroundColor: c.glass,
      backdropFilter: "blur(22px) saturate(1.3)",
      WebkitBackdropFilter: "blur(22px) saturate(1.3)",
      boxShadow: "0 -12px 30px rgba(10,6,30,.3)",
      height: "var(--peek)",
      maxHeight: "72dvh",
      overflow: "hidden",
      flex: "none",
      transition: "height .34s cubic-bezier(.2,.9,.3,1)",
      textAlign: "left",
    },
    dragging: { transition: "none" },
    sheetProgress: { flex: "none", marginTop: 10, marginBottom: 4, height: 8 },
  });
</script>

<script lang="ts">
  import { game } from "../../state/game.svelte";
  import { theme } from "../../state/theme.svelte";
  import { ui } from "../../state/ui.svelte";
  import TopicLine from "../header/TopicLine.svelte";
  import { card } from "../ui/card";
  import ProgressBar from "../ui/ProgressBar.svelte";
  import SheetTab from "./SheetTab.svelte";
  import WordList from "./WordList.svelte";
  import { sheetGestures } from "./sheet";

  let dragging = $state(false);
  const f = $derived(game.found.length),
    t = $derived(game.placed.length);
  const dock = $derived(ui.mobile);

  const gestures = (el: HTMLElement) => (dock ? sheetGestures(el, d => (dragging = d)) : undefined);
  // open height hugs the words (up to 62% of the screen), so there's no empty slab under short lists
  function hug(el: HTMLElement) {
    const open = ui.sheetOpen;
    void ui.sheetTick;
    const list = el.querySelector<HTMLElement>("#wl");
    if (!dock) return;
    if (!open) {
      el.style.height = "";
      if (list) list.scrollTop = 0;
      return;
    }
    const peek = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--peek")) || 84,
      full = Math.min(innerHeight * 0.62, innerHeight - 120);
    const from = el.getBoundingClientRect().height;
    el.style.transition = "none";
    el.style.height = "auto";
    const need = el.scrollHeight + Math.max(0, list ? list.scrollHeight - list.clientHeight : 0) + 8;
    el.style.height = from + "px";
    void el.offsetHeight;
    el.style.transition = "";
    el.style.height = Math.max(peek, Math.min(full, need)) + "px";
  }
</script>

<section
  id="words"
  {@attach gestures}
  {@attach hug}
  aria-label="Words to find"
  {...stylex.attrs(card.card, s.words, ui.big && s.big, dock && s.sheet, dragging && s.dragging)}
>
  {#if dock}
    <SheetTab />
    {#if ui.sheetOpen}<TopicLine place="sheet" />{/if}
  {:else}
    <h2 {...stylex.attrs(s.h2)}><span>Find these</span><span id="left">{t ? `${t - f} left` : ""}</span></h2>
  {/if}
  <WordList />
  {#if !dock || ui.sheetOpen}
    <ProgressBar
      pct={t ? (f / t) * 100 : 0}
      xstyle={dock ? s.sheetProgress : s.progress}
      fill={theme.active && s.themedBar}
    />
  {/if}
</section>
