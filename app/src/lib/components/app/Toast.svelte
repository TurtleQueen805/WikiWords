<!-- A short message that drops in under the header (see toast() in state/ui). -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    toast: {
      position: "fixed",
      left: "50%",
      top: 70,
      maxWidth: "calc(100vw - 24px)",
      width: "max-content",
      textAlign: "center",
      transform: "translate(-50%, -20px)",
      opacity: 0,
      backgroundColor: c.toastBg,
      color: c.toastText,
      paddingBlock: 10,
      paddingInline: 18,
      borderRadius: 99,
      fontWeight: 800,
      zIndex: 50,
      transition: "all .25s",
      pointerEvents: "none",
      boxShadow: "0 6px 20px rgba(0,0,0,.35)",
    },
    on: { opacity: 1, transform: "translate(-50%, 0)" },
    big: { fontSize: 22, paddingBlock: 14, paddingInline: 26 },
  });
</script>

<script lang="ts">
  import { ui } from "../../state/ui.svelte";
</script>

<div id="toast" role="status" {...stylex.attrs(s.toast, ui.toastOn && s.on, ui.big && s.big)}>{ui.toastText}</div>
