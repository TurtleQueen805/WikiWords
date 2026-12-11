<!-- The timer pill: shows the time and pauses or resumes the game. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    btn: {
      cursor: "pointer",
      color: "inherit",
      fontWeight: 800,
      filter: { default: null, ":hover": "brightness(1.2)" },
    },
    on: { backgroundColor: c.accent, color: c.onAccent, borderColor: c.accent },
    i: { fontStyle: "normal", fontSize: 15 },
    ico: { width: 16, height: 16 },
  });
</script>

<script lang="ts">
  import { game, play, setPause } from "../../state/game.svelte";
  import { fmt } from "../../util";
  import Icon from "../ui/Icon.svelte";
  import Pill from "../ui/Pill.svelte";
  import { hdr } from "./styles";

  let { themed }: { themed: boolean } = $props();
</script>

<Pill
  id="pauseBtn"
  pressed={play.paused}
  onclick={() => setPause(!play.paused)}
  title={play.paused ? "Resume the timer" : "Pause the timer"}
  xstyle={[s.btn, themed && hdr.themed, play.paused && s.on, hdr.pillTiny]}
>
  <i {...stylex.attrs(s.i)}><Icon name={play.paused ? "play" : "pause"} xstyle={s.ico} /></i><span id="time">
    {fmt(game.elapsed)}
  </span>
</Pill>
