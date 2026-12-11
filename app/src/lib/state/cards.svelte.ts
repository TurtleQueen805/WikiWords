/* Holo cards: find a special word and a trading card with its picture and fact flies in. */
import type { Placed } from "../types";
import { reduceMotion } from "../util";
import { game, play, setPause } from "./game.svelte";
import { cardData } from "./pictures.svelte";
import { room } from "./rooms.svelte";
import { ui } from "./ui.svelte";

export const card = $state({
  /** the word on the card */
  word: null as Placed | null,
  name: "",
  type: "",
  no: "",
  text: "",
  /** picture, or "" for the letter placeholder */
  img: "",
  /** bumps every time a card opens, so the card replays its entrance */
  seq: 0,
  leaving: false,
});

let afterCard: (() => void) | null = null,
  cardPaused = false;
export const setAfterCard = (f: () => void) => {
  afterCard = f;
};

export function showCard(p: Placed) {
  if (ui.cardOpen) return;
  ui.cardOpen = true;
  const num = game.placed.indexOf(p) + 1;
  card.word = p;
  card.name = p.show;
  card.type = `Rare find · ${game.title}`;
  card.no = `No. ${String(num).padStart(2, "0")}/${String(game.placed.length).padStart(2, "0")}`;
  const F = (game.info && game.info.facts) || {};
  card.text = F[p.w] || "Loading a fact…";
  card.img = "";
  card.leaving = false;
  card.seq++;
  const seq = card.seq;
  cardData(p).then(d => {
    if (!ui.cardOpen || card.seq !== seq) return;
    card.img = d.img || (game.info && game.info.thumb) || "";
    if (!F[p.w]) card.text = d.text || `You found ${p.show}, one of the rare words in this puzzle!`;
  });
  // solo games pause while the card is up; shared rooms keep running
  cardPaused = false;
  if (!room.mp && !play.paused && !game.done) {
    setPause(true);
    play.cover = false;
    cardPaused = true;
  }
}

export function closeCard() {
  if (!ui.cardOpen || card.leaving) return;
  card.leaving = true;
  setTimeout(
    () => {
      ui.cardOpen = false;
      card.leaving = false;
      card.word = null;
      if (cardPaused) {
        cardPaused = false;
        setPause(false);
      }
      if (afterCard) {
        const f = afterCard;
        afterCard = null;
        setTimeout(f, 200);
      }
    },
    reduceMotion() ? 0 : 350,
  );
}
