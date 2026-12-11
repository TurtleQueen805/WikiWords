<!-- Downloads: save packs and topics ahead of time, see storage use, manage saved topics. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";

  const s = stylex.create({
    modal: { width: "min(680px, 100%)" },
    net: {
      marginBlock: 10,
      marginInline: 0,
      paddingBlock: 10,
      paddingInline: 12,
      borderRadius: 12,
      backgroundColor: "rgba(61,224,255,.14)",
      color: "#c9f6ff",
      fontWeight: 600,
      fontSize: 14,
    },
    off: { opacity: 0.4, pointerEvents: "none", filter: "grayscale(.6)" },
    packs: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 8 },
  });
</script>

<script lang="ts">
  import { PACKS } from "../../data/packs";
  import { dl, refresh, togglePack } from "../../state/downloads.svelte";
  import { ui } from "../../state/ui.svelte";
  import Label from "../ui/Label.svelte";
  import Modal from "../ui/Modal.svelte";
  import ModalText from "../ui/ModalText.svelte";
  import ModalTitle from "../ui/ModalTitle.svelte";
  import PackTile from "./PackTile.svelte";
  import SaveBar from "./SaveBar.svelte";
  import SavedList from "./SavedList.svelte";
  import StorageMeter from "./StorageMeter.svelte";
  import TopicSearch from "./TopicSearch.svelte";

  // going on or offline changes what can be saved
  $effect(() => {
    void ui.online;
    refresh();
  });
</script>

<Modal id="dlBox" labelledby="dlTitle" xstyle={s.modal} onclose={() => (ui.dlOpen = false)}>
  <ModalTitle id="dlTitle" text="Down" bold="loads" />
  <ModalText>Save topics now so they're ready to play later, even with no internet.</ModalText>
  <StorageMeter />
  {#if !ui.online}
    <div id="dlNet" {...stylex.attrs(s.net)}>
      📴 You're offline. Searching and packs need the internet, but you can still browse and remove saved topics.
    </div>
  {/if}
  <div id="dlOnline" {...stylex.attrs(!ui.online && s.off)}>
    <Label>Packs</Label>
    <div id="packs" {...stylex.attrs(s.packs)}>
      {#each PACKS as pk (pk.id)}<PackTile
          pack={pk}
          on={dl.packs.has(pk.id)}
          have={dl.have}
          onclick={() => togglePack(pk.id)}
        />{/each}
    </div>
    <TopicSearch />
  </div>
  <SaveBar />
  <SavedList />
</Modal>
