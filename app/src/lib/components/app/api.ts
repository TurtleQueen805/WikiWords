/* window.WikiWords: a small console API for debugging, themes and tests. */
import { view } from "../../board/engine";
import { cfg } from "../../puzzle";
import { showCard } from "../../state/cards.svelte";
import { build, game, markFound, onFound } from "../../state/game.svelte";
import { isSpecial } from "../../state/pictures.svelte";
import { fetchWiki } from "../../state/setup.svelte";
import type { Placed } from "../../types";
import { norm } from "../../util";
import { extract, makeInfo } from "../../words";

export function exposeApi() {
  window.WikiWords = {
    get state() {
      return game;
    },
    build,
    markFound,
    onFound,
    cfg,
    extract,
    makeInfo,
    fetchWiki,
    view,
    isSpecial: (w: string) => isSpecial(norm(w)),
    showCard: (p: Placed) => showCard(p),
  };
}
