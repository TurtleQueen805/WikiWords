<!-- Co-op: how many words the whole room has found. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { bp, c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    box: { display: { default: "block", [bp.mobile]: "none" } },
    lab: {
      display: "flex",
      justifyContent: "space-between",
      fontSize: 12,
      letterSpacing: 1,
      textTransform: "uppercase",
      color: c.mute,
      fontWeight: 800,
    },
    labBig: { fontSize: 14 },
    b: { color: c.text, letterSpacing: 0, fontSize: 14 },
    bBig: { fontSize: 22 },
    bar: { marginTop: 6 },
    barBig: { height: 14 },
  });
</script>

<script lang="ts">
  import { game } from "../../state/game.svelte";
  import { ui } from "../../state/ui.svelte";
  import ProgressBar from "../ui/ProgressBar.svelte";

  const f = $derived(game.found.length),
    t = $derived(game.placed.length);
</script>

<div id="mpTeam" {...stylex.attrs(s.box)}>
  <div {...stylex.attrs(s.lab, ui.big && s.labBig)}>
    <span>Team score</span><b id="mpTeamTxt" {...stylex.attrs(s.b, ui.big && s.bBig)}>{f} of {t} words</b>
  </div>
  <ProgressBar pct={t ? (f / t) * 100 : 0} xstyle={[s.bar, ui.big && s.barBig]} />
</div>
