<!-- Over the board while paused: the letters have shrunk to dots behind it. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c, font } from "../../styles/tokens.stylex";

  const s = stylex.create({
    cover: {
      position: "absolute",
      inset: 0,
      zIndex: 5,
      display: "grid",
      placeItems: "center",
      textAlign: "center",
      color: c.text,
    },
    pz: { fontFamily: font.display, fontSize: "clamp(28px, 7cqmin, 52px)" },
    p: { marginTop: 4, marginBottom: 14, marginInline: 0, fontWeight: 600 },
    ico: { width: 18, height: 18 },
  });
</script>

<script lang="ts">
  import { setPause } from "../../state/game.svelte";
  import Button from "../ui/Button.svelte";
  import Icon from "../ui/Icon.svelte";
</script>

<div id="pausedCover" {...stylex.attrs(s.cover)}>
  <div>
    <div {...stylex.attrs(s.pz)}>Paused</div>
    <p {...stylex.attrs(s.p)}>Take your time reading the facts.</p>
    <Button id="resumeBtn" variant="go" onclick={() => setPause(false)}>
      <Icon name="play" xstyle={s.ico} /> Resume
    </Button>
  </div>
</div>
