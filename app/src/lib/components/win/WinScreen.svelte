<!-- You found them all: time, summary, Turk (maybe), and what to play next. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c, font } from "../../styles/tokens.stylex";

  const s = stylex.create({
    win: { textAlign: "center" },
    big: { fontSize: 64, lineHeight: 1 },
    time: { fontFamily: font.display, fontSize: 44, color: c.accent, marginBlock: 6, marginInline: 0 },
    row: { display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 18 },
  });
</script>

<script lang="ts">
  import { build, game, win } from "../../state/game.svelte";
  import { isGuest } from "../../state/rooms.svelte";
  import { openSetup } from "../../state/setup.svelte";
  import { turk } from "../../state/turk.svelte";
  import { ui } from "../../state/ui.svelte";
  import { fmt } from "../../util";
  import Button from "../ui/Button.svelte";
  import Modal from "../ui/Modal.svelte";
  import ModalText from "../ui/ModalText.svelte";
  import ModalTitle from "../ui/ModalTitle.svelte";
  import WinTurk from "./WinTurk.svelte";

  let again = $state<HTMLButtonElement>();
  $effect(() => again?.focus());
  const guest = $derived(isGuest());
  const close = () => (ui.winOpen = false);
</script>

<Modal id="winBox" labelledby="winTitle" xstyle={s.win}>
  <div id="winIco" {...stylex.attrs(s.big)}>{win.icon}</div>
  <ModalTitle id="winTitle" text={win.title[0]} bold={win.title[1]} />
  <div id="winTime" {...stylex.attrs(s.time)}>{fmt(game.elapsed)}</div>
  <ModalText id="winSub">{win.sub}</ModalText>
  {#if turk.winQuip}<WinTurk quip={turk.winQuip} />{/if}
  {#if !guest}
    <div {...stylex.attrs(s.row)}>
      <Button
        id="againBtn"
        variant="go"
        bind:el={again}
        onclick={() => {
          close();
          build();
        }}
      >
        🔁 Same topic, new grid
      </Button>
      <Button
        id="winNew"
        variant="pink"
        onclick={() => {
          close();
          openSetup();
        }}
      >
        ✨ New topic
      </Button>
    </div>
  {/if}
</Modal>
