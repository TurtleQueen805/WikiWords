<!-- Paste any text instead of a Wikipedia article. Opens by itself when Wikipedia can't be reached. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    box: { marginTop: 14 },
    summary: { cursor: "pointer", color: c.mute, fontWeight: 600, fontSize: 14 },
    text: {
      width: "100%",
      minHeight: 110,
      marginTop: 8,
      borderRadius: 14,
      borderWidth: 2,
      borderStyle: "solid",
      borderColor: "rgba(255,255,255,.2)",
      backgroundColor: "rgba(0,0,0,.25)",
      padding: 12,
      resize: "vertical",
    },
    go: { marginTop: 8 },
  });
</script>

<script lang="ts">
  import { setup, usePaste } from "../../state/setup.svelte";
  import Button from "../ui/Button.svelte";
</script>

<details id="pasteBox" bind:open={setup.pasteOpen} {...stylex.attrs(s.box)}>
  <summary {...stylex.attrs(s.summary)}>Paste text instead</summary>
  <textarea id="paste" placeholder="Paste any article or notes here…" bind:value={setup.paste} {...stylex.attrs(s.text)}
  ></textarea>
  <Button id="pasteGo" onclick={usePaste} xstyle={s.go}>Use this text</Button>
</details>
