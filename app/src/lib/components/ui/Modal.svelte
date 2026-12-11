<!-- A dialog over a dimmed, blurred page. Dialogs always use the dark palette. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    overlay: {
      position: "fixed",
      inset: 0,
      zIndex: 20,
      display: "grid",
      placeItems: "center",
      padding: 16,
      backgroundColor: "rgba(14,8,40,.72)",
      backdropFilter: "blur(8px)",
    },
    card: {
      color: c.text,
      width: "min(560px, 100%)",
      maxHeight: "calc(100dvh - 32px)",
      overflow: "auto",
      position: "relative",
      backgroundImage: "linear-gradient(160deg, #3a2490, #251660)",
      borderWidth: 2,
      borderStyle: "solid",
      borderColor: "rgba(255,255,255,.18)",
      borderRadius: 24,
      padding: "clamp(18px,4vw,28px)",
      boxShadow: "0 30px 80px rgba(0,0,0,.5)",
    },
    close: { position: "absolute", top: 12, right: 12 },
  });
</script>

<script lang="ts">
  import type { StyleXStyles } from "@stylexjs/stylex";
  import type { Snippet } from "svelte";
  import Button from "./Button.svelte";

  type Props = {
    id: string;
    labelledby: string;
    xstyle?: StyleXStyles;
    /** shows the ✕ button */
    onclose?: () => void;
    /** clicking the dimmed area */
    onbackdrop?: () => void;
    children: Snippet;
  };
  let { id, labelledby, xstyle, onclose, onbackdrop, children }: Props = $props();
  // dialogs switch to the dark palette through the modal-tokens class (app.css)
  const card = $derived(stylex.attrs(s.card, xstyle));
</script>

<div
  {id}
  onclick={e => {
    if (e.target === e.currentTarget) onbackdrop?.();
  }}
  {...stylex.attrs(s.overlay)}
>
  <div
    role="dialog"
    aria-modal="true"
    aria-labelledby={labelledby}
    class="modal-tokens {card.class}"
    style={card.style}
  >
    {#if onclose}<Button icon aria-label="Close" onclick={onclose} xstyle={s.close}>✕</Button>{/if}
    {@render children()}
  </div>
</div>
