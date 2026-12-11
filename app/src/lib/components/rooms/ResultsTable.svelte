<!-- Team battle scores side by side; the winner of each score gets a 🏆. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c, font } from "../../styles/tokens.stylex";

  const s = stylex.create({
    table: {
      display: "grid",
      gridTemplateColumns: "1.2fr 1fr 1fr",
      gap: 6,
      marginTop: 8,
      marginBottom: 12,
      marginInline: 0,
      fontWeight: 700,
    },
    cell: {
      paddingBlock: 9,
      paddingInline: 10,
      borderRadius: 12,
      backgroundColor: "rgba(255,255,255,.07)",
      textAlign: "center",
      fontVariantNumeric: "tabular-nums",
    },
    rh: {
      backgroundColor: "transparent",
      textAlign: "left",
      color: c.mute,
      fontSize: 13,
      display: "flex",
      alignItems: "center",
    },
    th: { fontFamily: font.display, fontWeight: 400, fontSize: 19, backgroundColor: "transparent" },
    tc: (tc: string) => ({ color: tc }),
    win: (tc: string) => ({
      backgroundColor: `color-mix(in srgb, ${tc} 30%, transparent)`,
      outline: `2px solid ${tc}`,
      "::after": { content: '" 🏆"' },
    }),
  });
  const num = (x: unknown) => (Number.isFinite(+(x as number)) ? +(x as number) : 0);
</script>

<script lang="ts">
  import { TEAMS, validName, type Results, type TeamId } from "../../state/rooms.svelte";
  import { fmt } from "../../util";

  let { r, mine }: { r: Results; mine: TeamId | undefined } = $props();
  const IDS: TeamId[] = ["A", "B"];
  type Team = Results["teams"][TeamId];
  const ROWS: { label: string; key: keyof Results["wins"]; show: (x: Team) => string }[] = [
    { label: "Finds per minute", key: "fpm", show: x => num(x.fpm).toFixed(2) },
    { label: "Accuracy", key: "acc", show: x => Math.round(num(x.acc) * 100) + "%" },
    { label: "Speed", key: "speed", show: x => (x.time == null ? "didn't finish" : fmt(num(x.time))) },
  ];
</script>

<div id="resTable" {...stylex.attrs(s.table)}>
  <div {...stylex.attrs(s.cell, s.rh)}></div>
  {#each IDS as t (t)}<div {...stylex.attrs(s.cell, s.th, s.tc(TEAMS[t].color))}>
      {TEAMS[t].icon}
      {TEAMS[t].name}{t === mine ? " (you)" : ""}
    </div>{/each}
  {#each ROWS as row (row.key)}
    <div {...stylex.attrs(s.cell, s.rh)}>{row.label}</div>
    {#each IDS as t (t)}
      <div {...stylex.attrs(s.cell, r.wins[row.key] === t && s.win(TEAMS[t].color))}>
        {row.show(r.teams[t])}{#if row.key === "acc" && r.teams[t].tries}&nbsp;<small>
            ({num(r.teams[t].tries)} tries)
          </small>{/if}
      </div>
    {/each}
  {/each}
  <div {...stylex.attrs(s.cell, s.rh)}>Words found</div>
  {#each IDS as t (t)}<div {...stylex.attrs(s.cell)}>{num(r.teams[t].finds)} of {num(r.teams[t].total)}</div>{/each}
  <div {...stylex.attrs(s.cell, s.rh)}>Top finder</div>
  {#each IDS as t (t)}
    <div {...stylex.attrs(s.cell)}>
      {r.teams[t].mvp && validName(r.teams[t].mvp) ? `${r.teams[t].mvp} (${num(r.teams[t].mvpN)})` : "–"}
    </div>
  {/each}
</div>
