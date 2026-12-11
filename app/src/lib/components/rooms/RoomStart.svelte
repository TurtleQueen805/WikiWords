<!-- Play together, before you're in a room: your name, then host or join. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";
  import { bp } from "../../styles/tokens.stylex";

  const s = stylex.create({
    grid: {
      display: "grid",
      gridTemplateColumns: { default: "1fr 1fr", [bp.narrowModal]: "1fr" },
      gap: 12,
      marginTop: 6,
    },
  });
</script>

<script lang="ts">
  import { room } from "../../state/rooms.svelte";
  import ModalText from "../ui/ModalText.svelte";
  import ModalTitle from "../ui/ModalTitle.svelte";
  import Status from "../ui/Status.svelte";
  import HostPanel from "./HostPanel.svelte";
  import JoinPanel from "./JoinPanel.svelte";
  import YourName from "./YourName.svelte";

  let host = $state<HTMLButtonElement>(),
    join = $state<HTMLButtonElement>();
  $effect(() => {
    const t = setTimeout(() => (room.joinCode ? join : host)?.focus(), 50);
    return () => clearTimeout(t);
  });
</script>

<div id="mpStart">
  <ModalTitle id="mpTitle" text="Play " bold="together" />
  <ModalText>
    Make a private room and share its code. Only people with the code can knock, and the host lets them in. There's no
    chat, just emoji cheers. Great for family game night or a team meeting.
  </ModalText>
  <YourName />
  <div {...stylex.attrs(s.grid)}>
    <HostPanel bind:el={host} />
    <JoinPanel bind:el={join} />
  </div>
  <Status id="mpStatus" text={room.status} err={room.statusErr} />
</div>
