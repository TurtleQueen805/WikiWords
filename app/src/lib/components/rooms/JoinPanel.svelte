<!-- Join a room with its 4-letter code. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { font } from "../../styles/tokens.stylex";

  const s = stylex.create({
    code: {
      height: 52,
      borderRadius: 14,
      borderWidth: 2,
      borderStyle: "solid",
      borderColor: "rgba(255,255,255,.2)",
      backgroundColor: "rgba(0,0,0,.25)",
      textAlign: "center",
      fontFamily: font.display,
      fontSize: 28,
      letterSpacing: 8,
      textTransform: "uppercase",
      "::placeholder": { color: "#7d73b5", letterSpacing: 6 },
    },
  });
</script>

<script lang="ts">
  import { joinRoom, room } from "../../state/rooms.svelte";
  import Button from "../ui/Button.svelte";
  import Label from "../ui/Label.svelte";
  import { panel } from "./panel";

  let { el = $bindable() }: { el?: HTMLButtonElement } = $props();
  function typed(e: Event & { currentTarget: HTMLInputElement }) {
    const v = e.currentTarget.value
      .toUpperCase()
      .replace(/[^A-Z]/g, "")
      .slice(0, 4);
    room.joinCode = v;
    if (v !== e.currentTarget.value) e.currentTarget.value = v;
  }
</script>

<form
  id="mpJoinForm"
  onsubmit={e => {
    e.preventDefault();
    joinRoom(room.joinCode);
  }}
  {...stylex.attrs(panel.box)}
>
  <Label xstyle={panel.lab}>Join a room</Label>
  <input
    id="mpCode"
    maxlength="4"
    placeholder="CODE"
    autocomplete="off"
    autocapitalize="characters"
    spellcheck="false"
    aria-label="Room code"
    value={room.joinCode}
    oninput={typed}
    {...stylex.attrs(s.code)}
  />
  <Button id="mpJoin" type="submit" variant="pink" bind:el disabled={room.joining} xstyle={panel.btn}>Join</Button>
</form>
