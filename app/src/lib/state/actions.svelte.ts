/* The action buttons: hint, shuffle, show answers, and the topic theme on/off. */
import { fx, setDirty } from "../board/engine";
import { build, game, save, swirl } from "./game.svelte";
import { ico, theme } from "./theme.svelte";
import { toast } from "./ui.svelte";
export function hint() {
  const left = game.placed.filter(p => !game.found.includes(p.w));
  if (!left.length) return;
  const p = left[(Math.random() * left.length) | 0];
  fx.hint(p.cells[0]);
  game.hints++;
  toast(`Look for ${p.show} starting here ${ico("hint", "👀")}`);
  save();
}
export function shuffle() {
  if (game.done) return;
  swirl();
  build(true);
  toast("Shuffled! Your found words are still found ⭐");
}
export function toggleAnswers() {
  game.shown = !game.shown;
  setDirty();
  save();
}
export function toggleTheme() {
  game.noTheme = !game.noTheme;
  save();
  setDirty();
  const t = theme.found;
  toast(game.noTheme ? "Theme off for this puzzle" : t ? "Theme on: " + t.name + " " + t.icon : "");
}
