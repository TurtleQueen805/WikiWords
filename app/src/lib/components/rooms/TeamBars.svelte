<!-- Team battle: each team's progress, yours highlighted. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    box: { display: "flex", flexDirection: "column", gap: 6 },
    row: {
      display: "grid",
      gridTemplateColumns: "auto 1fr auto",
      alignItems: "center",
      gap: 8,
      fontWeight: 800,
      fontSize: 13,
      color: c.mute,
    },
    mine: { color: c.text },
    big: { fontSize: 17 },
    bar: { height: 10 },
    barBig: { height: 16 },
    fill: (tc: string) => ({ backgroundImage: "none", backgroundColor: tc }),
    num: { fontVariantNumeric: "tabular-nums" },
  });
</script>

<script lang="ts">
  import { game } from "../../state/game.svelte";
  import { mpMe, TEAMS, teamProg, type Mp, type TeamId } from "../../state/rooms.svelte";
  import { ui } from "../../state/ui.svelte";
  import ProgressBar from "../ui/ProgressBar.svelte";

  let { mp }: { mp: Mp } = $props();
  const tp = $derived(mp.role === "host" ? teamProg() : mp.tp);
  const me = $derived(mpMe());
  const t = $derived(game.placed.length);
  const IDS: TeamId[] = ["A", "B"];
</script>

<div id="mpBattle" {...stylex.attrs(s.box)}>
  {#each IDS as k (k)}
    {@const n = tp ? tp[k] : 0}
    {@const mine = me?.team === k}
    <div {...stylex.attrs(s.row, mine && s.mine, ui.big && s.big)}>
      <span>{TEAMS[k].icon} {TEAMS[k].name}{mine ? " (you)" : ""} · {mp.players.filter(p => p.team === k).length}</span>
      <ProgressBar pct={t ? (n / t) * 100 : 0} xstyle={[s.bar, ui.big && s.barBig]} fill={s.fill(TEAMS[k].color)} />
      <span {...stylex.attrs(s.num)}>{n}/{t}</span>
    </div>
  {/each}
</div>
