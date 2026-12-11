<!-- "A new version is out": shown when the deployed version.json is newer than this page. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const up = stylex.keyframes({ from: { transform: "translate(-50%, 30px)", opacity: 0 } });
  const s = stylex.create({
    bar: {
      position: "fixed",
      zIndex: 60,
      left: "50%",
      bottom: "calc(16px + env(safe-area-inset-bottom))",
      transform: "translateX(-50%)",
      display: "flex",
      alignItems: "center",
      gap: 10,
      width: "max-content",
      maxWidth: "calc(100vw - 20px)",
      paddingBlock: 8,
      paddingRight: 8,
      paddingLeft: 16,
      borderRadius: 18,
      backgroundColor: "#2f1d80",
      color: "#fff",
      borderWidth: 2,
      borderStyle: "solid",
      borderColor: c.accent,
      boxShadow: "0 12px 40px rgba(0,0,0,.5)",
      fontWeight: 700,
      animationName: up,
      animationDuration: ".4s",
      animationTimingFunction: "ease-out",
    },
    btn: { height: 40, flex: "none" },
  });
</script>

<script lang="ts">
  import { dismissUpdate, reloadNow, version } from "../../state/offline.svelte";
  import Button from "../ui/Button.svelte";
</script>

{#if version.newer}
  <div id="update" role="alert" {...stylex.attrs(s.bar)}>
    <span>✨ A new version of WikiWords is out! Your game is saved.</span>
    <Button id="reloadBtn" variant="go" onclick={reloadNow} xstyle={s.btn}>Reload</Button>
    <Button id="laterBtn" icon aria-label="Not now" onclick={dismissUpdate} xstyle={s.btn}>✕</Button>
  </div>
{/if}
