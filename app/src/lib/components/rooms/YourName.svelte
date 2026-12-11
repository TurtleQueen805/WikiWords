<!-- Your fun player name (reroll it) and, for rooms that allow it, your real name. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c, font } from "../../styles/tokens.stylex";

  const s = stylex.create({
    nick: { display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" },
    name: { fontFamily: font.display, fontSize: 26, color: c.accent, flex: 1 },
    real: { display: "flex", flexDirection: "column", gap: 6, marginTop: 10 },
    label: { fontSize: 13, fontWeight: 700, color: c.mute },
    note: { fontWeight: 400 },
    input: {
      height: 42,
      borderRadius: 12,
      borderWidth: 2,
      borderStyle: "solid",
      borderColor: "rgba(255,255,255,.2)",
      backgroundColor: "rgba(0,0,0,.25)",
      paddingInline: 12,
      fontWeight: 600,
    },
  });
</script>

<script lang="ts">
  import { rerollNick, room, setReal } from "../../state/rooms.svelte";
  import Button from "../ui/Button.svelte";
  import Label from "../ui/Label.svelte";
</script>

<Label>Your player name</Label>
<div {...stylex.attrs(s.nick)}>
  <span id="mpNick" {...stylex.attrs(s.name)}>{room.nick}</span>
  <Button id="mpReroll" onclick={rerollNick}>🎲 New name</Button>
</div>
<div {...stylex.attrs(s.real)}>
  <label for="mpReal" {...stylex.attrs(s.label)}>
    Your real name <span {...stylex.attrs(s.note)}>(only shown in rooms that allow typed names)</span>
  </label>
  <input
    id="mpReal"
    maxlength="16"
    placeholder="e.g. Sam"
    autocomplete="nickname"
    spellcheck="false"
    value={room.real}
    oninput={e => setReal(e.currentTarget.value)}
    {...stylex.attrs(s.input)}
  />
</div>
