<!-- Play together, in a room: share it, big screen view, players, and the host's controls. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    code: { letterSpacing: 4 },
    row: { display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 },
    lime: { backgroundColor: c.lime, color: "#21153f", borderColor: c.lime },
    players: {
      listStyle: "none",
      margin: 0,
      padding: 0,
      display: "flex",
      flexDirection: "column",
      gap: 6,
      maxHeight: "40dvh",
      overflow: "auto",
    },
    note: { fontSize: 13 },
  });
</script>

<script lang="ts">
  import { endRound, freshGrid, mpEnd, MP_MAX, setBig, shareInvite, closeMp, type Mp } from "../../state/rooms.svelte";
  import { openSetup } from "../../state/setup.svelte";
  import { ui } from "../../state/ui.svelte";
  import Button from "../ui/Button.svelte";
  import Label from "../ui/Label.svelte";
  import ModalText from "../ui/ModalText.svelte";
  import ModalTitle from "../ui/ModalTitle.svelte";
  import DoorList from "./DoorList.svelte";
  import PlayerRow from "./PlayerRow.svelte";
  import { FRESH_LABEL, MODE_ABOUT, sortedPlayers } from "./players";

  let { mp }: { mp: Mp } = $props();
  let share = $state<HTMLButtonElement>();
  $effect(() => {
    const t = setTimeout(() => share?.focus(), 50);
    return () => clearTimeout(t);
  });
  const host = $derived(mp.role === "host");
  const players = $derived(sortedPlayers());
  function newTopic() {
    closeMp();
    ui.winOpen = false;
    openSetup();
  }
  function leave() {
    mpEnd(host ? "Room closed. Back to playing solo." : "You left the room.");
  }
</script>

<div id="mpRoom">
  <ModalTitle id="mpTitle" text="Room " bold={mp.code} boldId="mpRCode" boldStyle={s.code} />
  <ModalText id="mpRMode">{MODE_ABOUT[mp.mode]}</ModalText>
  <div {...stylex.attrs(s.row)}>
    <Button id="mpShare" variant="go" bind:el={share} onclick={shareInvite}>🔗 Copy invite link</Button>
    <Button
      id="mpBig"
      aria-pressed={ui.big}
      onclick={() => {
        setBig(!ui.big);
        closeMp();
      }}
      xstyle={ui.big && s.lime}
    >
      {ui.big ? "📺 Leave big screen" : "📺 Big screen view"}
    </Button>
  </div>
  {#if host && mp.waiting?.length}<DoorList waiting={mp.waiting} />{/if}
  <Label>Players</Label>
  <ul id="mpRPlayers" {...stylex.attrs(s.players)}>
    {#each players as p (p.id)}<PlayerRow {p} me={p.id === mp.me} />{/each}
  </ul>
  {#if host}
    <div id="mpHostCtl" {...stylex.attrs(s.row)}>
      <Button id="mpFresh" variant="pink" onclick={freshGrid}>{FRESH_LABEL[mp.mode]}</Button>
      <Button id="mpTopic" onclick={newTopic}>✨ Pick a new topic</Button>
      {#if mp.mode === "battle" && mp.roundOn}<Button id="mpEndRound" onclick={endRound}>
          ⏹ End round, show scores
        </Button>{/if}
    </div>
  {/if}
  <ModalText id="mpRNote" xstyle={s.note}>
    {host
      ? `Share the code ${mp.code} or the link. Friends join from the 👥 button${mp.door === "ask" ? ", then you let them in" : ""}. Up to ${MP_MAX} players. Sharing your screen in a meeting? Try the big screen view.`
      : "The host picks the topic. Hang tight for the next puzzle!"}
  </ModalText>
  <div {...stylex.attrs(s.row)}><Button id="mpLeave" onclick={leave}>🚪 Leave room</Button></div>
</div>
