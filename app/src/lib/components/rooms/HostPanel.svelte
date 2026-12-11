<!-- Host a room: game mode, kind of names, who can join, then Make a room. -->
<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { hostRoom, room, type Door, type Mode } from "../../state/rooms.svelte";
  import Button from "../ui/Button.svelte";
  import Label from "../ui/Label.svelte";
  import Segmented from "./Segmented.svelte";
  import { panel } from "./panel";

  let { el = $bindable() }: { el?: HTMLButtonElement } = $props();
  const MODES: { value: Mode; label: string; caption: string }[] = [
    { value: "coop", label: "🤝 Co-op", caption: "Find them together" },
    { value: "race", label: "🏁 Race", caption: "First to find all" },
    { value: "battle", label: "⚔️ Teams", caption: "Two teams battle" },
  ];
  const NAMES: { value: "fun" | "real"; label: string; caption: string }[] = [
    { value: "fun", label: "🦦 Fun names", caption: "Best for kids" },
    { value: "real", label: "✏️ Real names", caption: "For teams" },
  ];
  const DOORS: { value: Door; label: string; caption: string }[] = [
    { value: "ask", label: "🚪 Ask me first", caption: "You let each one in" },
    { value: "open", label: "🔓 Open door", caption: "Anyone with the code" },
  ];
</script>

<div {...stylex.attrs(panel.box)}>
  <Label xstyle={panel.lab}>Host a room</Label>
  <Segmented
    id="mpModes"
    label="Game mode"
    options={MODES}
    value={room.mode}
    onpick={v => (room.mode = v)}
    dataKey="m"
  />
  <Segmented
    id="mpNames"
    label="Player names"
    options={NAMES}
    value={room.names}
    onpick={v => (room.names = v)}
    dataKey="n"
  />
  <Segmented
    id="mpDoors"
    label="Who can join"
    options={DOORS}
    value={room.door}
    onpick={v => (room.door = v)}
    dataKey="d"
  />
  <Button id="mpHost" variant="go" bind:el disabled={room.hosting} onclick={hostRoom} xstyle={panel.btn}>
    Make a room
  </Button>
</div>
