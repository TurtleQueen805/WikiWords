<!-- Team battle results: who won, the three scores, and what they mean. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    defs: { margin: 0, paddingLeft: 18, fontSize: 13, color: c.mute, display: "flex", flexDirection: "column", gap: 4 },
    b: { color: c.text },
    note: { fontSize: 13 },
    row: { display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 14 },
  });
</script>

<script lang="ts">
  import { mpMe, newRound, room, TEAMS, type Results } from "../../state/rooms.svelte";
  import { ui } from "../../state/ui.svelte";
  import Button from "../ui/Button.svelte";
  import Modal from "../ui/Modal.svelte";
  import ModalText from "../ui/ModalText.svelte";
  import ModalTitle from "../ui/ModalTitle.svelte";
  import ResultsTable from "./ResultsTable.svelte";

  let { r }: { r: Results } = $props();
  const mine = $derived(mpMe()?.team);
  const close = () => (ui.resOpen = false);
  const sub = $derived(
    r.winner === "tie"
      ? "Both teams won the same number of scores."
      : mine
        ? mine === r.winner
          ? "Your team won the round. Great teamwork!"
          : "So close! Your team will get them next round."
        : "",
  );
</script>

<Modal id="resBox" labelledby="resTitle" onclose={close}>
  {#if r.winner === "tie"}<ModalTitle id="resTitle" text="It's a " bold="tie!" />
  {:else}<ModalTitle id="resTitle" text="{TEAMS[r.winner].icon} {TEAMS[r.winner].name} " bold="wins!" />{/if}
  <ModalText id="resSub">{sub}</ModalText>
  <ResultsTable {r} {mine} />
  <ul {...stylex.attrs(s.defs)}>
    <li>
      <b {...stylex.attrs(s.b)}>Finds per minute</b> = words the team found ÷ minutes played ÷ players on the team, so a bigger
      team doesn't win just by being bigger.
    </li>
    <li>
      <b {...stylex.attrs(s.b)}>Accuracy</b> = correct selections ÷ all selections. Dragging over letters that aren't a word,
      or a word your team already found, counts as a miss.
    </li>
    <li><b {...stylex.attrs(s.b)}>Speed</b> = time to find every word. A team that didn't finish loses this one.</li>
  </ul>
  <ModalText xstyle={s.note}>The team that wins 2 of the 3 scores wins the round.</ModalText>
  <div {...stylex.attrs(s.row)}>
    {#if room.mp?.role === "host"}<Button id="resAgain" variant="pink" onclick={newRound}>
        ⚔️ New round, new teams
      </Button>{/if}
    <Button id="resOk" onclick={close}>Close</Button>
  </div>
</Modal>
