/* Keys and taps that belong to the whole page rather than one component, in the same order the
   single-file app handled them. Board keys (zoom, pan) live in board/input.ts. */
import { card, closeCard } from "../../state/cards.svelte";
import { closeFacts } from "../../state/game.svelte";
import { closeMp } from "../../state/rooms.svelte";
import { closeSetup } from "../../state/setup.svelte";
import { setSheet, ui } from "../../state/ui.svelte";

export function installKeys() {
  // a holo card is up: Escape or Enter collects it, before anything else sees the key
  const cardKeys = (e: KeyboardEvent) => {
    if (ui.cardOpen && !card.leaving && (e.key === "Escape" || e.key === "Enter")) {
      e.preventDefault();
      closeCard();
    }
  };
  // Downloads sits on top of the New puzzle screen, so Escape closes only Downloads
  const dlKeys = (e: KeyboardEvent) => {
    if (e.key === "Escape" && ui.dlOpen) {
      e.stopImmediatePropagation();
      ui.dlOpen = false;
    }
  };
  const escape = (e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    if (ui.sheetOpen) setSheet(false);
    if (ui.mpOpen) {
      closeMp();
      return;
    }
    if (ui.resOpen) {
      ui.resOpen = false;
      return;
    }
    if (ui.learnOpen) closeFacts();
    if (ui.winOpen) ui.winOpen = false;
    else if (ui.setupOpen) closeSetup();
  };
  // the open word sheet closes when you press anywhere outside the footer
  const outside = (e: PointerEvent) => {
    if (ui.sheetOpen && !(e.target as Element | null)?.closest?.("[data-foot]")) setSheet(false);
  };
  document.addEventListener("keydown", cardKeys, true);
  document.addEventListener("keydown", dlKeys, true);
  document.addEventListener("keydown", escape);
  document.addEventListener("pointerdown", outside, true);
  return () => {
    document.removeEventListener("keydown", cardKeys, true);
    document.removeEventListener("keydown", dlKeys, true);
    document.removeEventListener("keydown", escape);
    document.removeEventListener("pointerdown", outside, true);
  };
}
