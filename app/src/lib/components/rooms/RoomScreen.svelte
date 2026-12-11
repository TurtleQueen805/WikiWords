<!-- The Play together dialog: start (host or join) or, once in a room, the room. -->
<script lang="ts">
  import { closeMp, room } from "../../state/rooms.svelte";
  import Modal from "../ui/Modal.svelte";
  import RoomLobby from "./RoomLobby.svelte";
  import RoomStart from "./RoomStart.svelte";
</script>

<Modal id="mpBox" labelledby="mpTitle" onclose={closeMp}>
  {#if room.mp}<RoomLobby mp={room.mp} />{:else}<RoomStart />{/if}
</Modal>
