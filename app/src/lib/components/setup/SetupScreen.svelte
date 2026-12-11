<!-- New puzzle: search Wikipedia (or pick a sample or saved topic), choose how many words, then pick the words. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    link: {
      display: "block",
      marginTop: 12,
      fontWeight: 700,
      fontSize: 14,
      color: c.cyan,
      paddingBlock: 6,
      paddingInline: 0,
      textAlign: "left",
    },
  });
</script>

<script lang="ts">
  import { openDl } from "../../state/downloads.svelte";
  import { game } from "../../state/game.svelte";
  import { prefs, setCardsOn, setLetters3d } from "../../state/prefs.svelte";
  import { closeSetup, search, setup } from "../../state/setup.svelte";
  import { checkPictures } from "../../state/pictures.svelte";
  import { setTurk } from "../../state/turk.svelte";
  import { setDirty } from "../../board/engine";
  import Modal from "../ui/Modal.svelte";
  import ModalText from "../ui/ModalText.svelte";
  import ModalTitle from "../ui/ModalTitle.svelte";
  import SearchForm from "../ui/SearchForm.svelte";
  import Status from "../ui/Status.svelte";
  import Switch from "../ui/Switch.svelte";
  import InstallRow from "./InstallRow.svelte";
  import PasteBox from "./PasteBox.svelte";
  import SavedTopics from "./SavedTopics.svelte";
  import TopicIdeas from "./TopicIdeas.svelte";
  import WordCount from "./WordCount.svelte";
  import WordPicker from "./WordPicker.svelte";

  let q = $state<HTMLInputElement>();
  $effect(() => {
    const t = setTimeout(() => q?.focus(), 50);
    return () => clearTimeout(t);
  });
</script>

<Modal id="setup" labelledby="setupTitle" onclose={game.placed.length ? closeSetup : undefined}>
  <ModalTitle id="setupTitle" text="Pick a " bold="topic" />
  <ModalText>Anything on Wikipedia works: a band, a game, a country, a planet.</ModalText>
  <SearchForm
    id="q"
    bind:value={setup.q}
    bind:input={q}
    placeholder="Try “Minecraft” or “Black holes”"
    label="Topic"
    button="Go"
    enterkeyhint="go"
    onsubmit={() => {
      if (!search()) q?.focus();
    }}
  />
  <TopicIdeas />
  <SavedTopics />
  <button id="dlOpen" type="button" onclick={openDl} {...stylex.attrs(s.link)}>
    📥 Downloads: save topics and packs to play anywhere ›
  </button>
  <InstallRow />
  <WordCount />
  <Switch id="turkOn" checked={prefs.turkOn} onchange={setTurk}>🐢 Turk the Turtle stops by every 5 minutes</Switch>
  <Switch
    id="cardsOn"
    checked={prefs.cardsOn}
    onchange={on => {
      setCardsOn(on);
      setDirty();
      checkPictures();
    }}
  >
    ✦ Words with a Wikipedia picture drop a holo card
  </Switch>
  <Switch
    id="lettersOn3d"
    checked={prefs.letters3d}
    onchange={on => {
      setLetters3d(on);
      setDirty();
    }}
  >
    🧊 3D letters on the board
  </Switch>
  <PasteBox />
  <Status id="status" text={setup.status} err={setup.err} />
  {#if setup.pending}<WordPicker pending={setup.pending} />{/if}
</Modal>
