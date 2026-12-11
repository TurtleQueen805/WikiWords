<!-- The bouncer's list: guests waiting at the door, each with Let in and No thanks. Host only. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { c } from "../../styles/tokens.stylex";

  const s = stylex.create({
    list: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 6 },
    li: {
      display: "flex",
      alignItems: "center",
      flexWrap: "wrap",
      gap: 8,
      paddingBlock: 8,
      paddingInline: 12,
      borderRadius: 12,
      backgroundColor: "rgba(255,210,63,.12)",
      borderWidth: 1.5,
      borderStyle: "solid",
      borderColor: c.accent,
      fontWeight: 700,
    },
    name: { marginRight: "auto" },
    small: { paddingBlock: 6, paddingInline: 12, fontSize: 14 },
  });
</script>

<script lang="ts">
  import { answerDoor, type Waiting } from "../../state/rooms.svelte";
  import Button from "../ui/Button.svelte";
  import Label from "../ui/Label.svelte";

  let { waiting }: { waiting: Waiting[] } = $props();
</script>

<Label>At the door</Label>
<ul id="mpDoor" aria-live="polite" {...stylex.attrs(s.list)}>
  {#each waiting as w (w.peer)}
    <li {...stylex.attrs(s.li)}>
      <span {...stylex.attrs(s.name)}>🚪 {w.name} wants to join</span>
      <Button variant="go" data-door="in" onclick={() => answerDoor(w.peer, true)} xstyle={s.small}>Let in</Button>
      <Button data-door="no" onclick={() => answerDoor(w.peer, false)} xstyle={s.small}>No thanks</Button>
    </li>
  {/each}
</ul>
