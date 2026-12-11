<!-- Hint, Shuffle, Facts, Effects and Answers. Two columns beside the board; one row of tiles in the phone footer. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { bp } from "../../styles/tokens.stylex";

  const s = stylex.create({
    bar: {
      display: "grid",
      gridTemplateColumns: { default: "1fr 1fr", [bp.mobile]: "repeat(5, minmax(0, 1fr))" },
      gap: { default: 8, [bp.mobile]: 6 },
    },
    docked: { flexGrow: "1", flexShrink: "1", flexBasis: "100%", order: -1, marginBottom: 6 },
  });
</script>

<script lang="ts">
  import { hint, shuffle, toggleAnswers } from "../../state/actions.svelte";
  import { game, openFacts, play } from "../../state/game.svelte";
  import { room } from "../../state/rooms.svelte";
  import { ui } from "../../state/ui.svelte";
  import ActionButton from "./ActionButton.svelte";
  import EffectsPicker from "./EffectsPicker.svelte";
  import { tile } from "./tile";

  let { docked = false }: { docked?: boolean } = $props();
  const stopped = $derived(game.done || play.paused);
</script>

<div id="actions" {...stylex.attrs(s.bar, docked && s.docked)}>
  <ActionButton id="hintBtn" icon="hint" label="Hint" disabled={stopped} onclick={hint} />
  <ActionButton
    id="shuffleBtn"
    icon="shuffle"
    label="Shuffle"
    disabled={!!room.mp || stopped}
    title={room.mp ? "Shuffling is off while playing together" : undefined}
    onclick={shuffle}
  />
  {#if ui.drawer}<ActionButton id="learnBtn" icon="book" label="Facts" onclick={openFacts} />{/if}
  <EffectsPicker />
  <ActionButton
    id="giveBtn"
    icon={game.shown ? "eyeoff" : "eye"}
    label={game.shown ? "Hide" : "Answers"}
    xstyle={tile.wide}
    disabled={stopped || (!!room.mp && room.mp.mode !== "coop")}
    onclick={toggleAnswers}
  />
</div>
