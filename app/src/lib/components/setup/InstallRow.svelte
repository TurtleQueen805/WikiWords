<!-- Install as an app: a button where the browser offers it, steps on iPhone. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    row: { marginTop: 14, display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" },
    ios: { fontSize: 13, color: c.mute },
  });
</script>

<script lang="ts">
  import { install, promptInstall } from "../../state/offline.svelte";
  import Button from "../ui/Button.svelte";
</script>

{#if install.row}
  <div id="installRow" {...stylex.attrs(s.row)}>
    {#if install.button}<Button id="installBtn" onclick={promptInstall}>📲 Install WikiWords</Button>{/if}
    {#if install.ios}
      <span id="iosHint" {...stylex.attrs(s.ios)}>
        📲 To install on iPhone: tap <b>Share</b> <span aria-hidden="true">⬆︎</span> then <b>Add to Home Screen</b>.
      </span>
    {/if}
  </div>
{/if}
