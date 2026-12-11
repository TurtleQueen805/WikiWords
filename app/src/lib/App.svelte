<!-- WikiWords: the whole page, built from the components below. Start here. -->
<script lang="ts">
  import { onMount } from "svelte";
  import { initGame, practicePuzzle, restore } from "./state/game.svelte";
  import { initOffline } from "./state/offline.svelte";
  import { initRooms } from "./state/rooms.svelte";
  import { welcome } from "./state/setup.svelte";
  import { initTurk } from "./state/turk.svelte";
  import { ui, watchWindow } from "./state/ui.svelte";
  import { room } from "./state/rooms.svelte";
  import { exposeApi } from "./components/app/api";
  import { installKeys } from "./components/app/keys";
  import { syncPage } from "./components/app/page.svelte";
  import PlayArea from "./components/app/PlayArea.svelte";
  import Toast from "./components/app/Toast.svelte";
  import UpdateBanner from "./components/app/UpdateBanner.svelte";
  import BoardCanvas from "./components/board/BoardCanvas.svelte";
  import CardLayer from "./components/card/CardLayer.svelte";
  import DownloadsScreen from "./components/downloads/DownloadsScreen.svelte";
  import Footer from "./components/footer/Footer.svelte";
  import Header from "./components/header/Header.svelte";
  import EmojiFly from "./components/rooms/EmojiFly.svelte";
  import ResultsScreen from "./components/rooms/ResultsScreen.svelte";
  import RoomScreen from "./components/rooms/RoomScreen.svelte";
  import SetupScreen from "./components/setup/SetupScreen.svelte";
  import TurkPopup from "./components/turk/TurkPopup.svelte";
  import Confetti from "./components/win/Confetti.svelte";
  import WinScreen from "./components/win/WinScreen.svelte";

  syncPage();
  onMount(() => {
    watchWindow();
    exposeApi();
    initGame();
    initTurk();
    initOffline();
    initRooms();
    if (!restore()) {
      practicePuzzle();
      welcome();
    }
    return installKeys();
  });
</script>

<BoardCanvas />
<Header />
<PlayArea />
<Footer />

<Toast />
<UpdateBanner />
{#if ui.setupOpen}<SetupScreen />{/if}
{#if ui.winOpen}<WinScreen />{/if}
<Confetti />
{#if ui.cardOpen}<CardLayer />{/if}
{#if ui.dlOpen}<DownloadsScreen />{/if}
{#if ui.mpOpen}<RoomScreen />{/if}
<EmojiFly />
{#if ui.resOpen && room.results}<ResultsScreen r={room.results} />{/if}
<TurkPopup />
