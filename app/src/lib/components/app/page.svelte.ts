/* Keeps the page itself in step with the game: light/dark tokens, the topic theme's colours,
   the browser's theme colour and the tab title. */
import { game } from "../../state/game.svelte";
import { theme } from "../../state/theme.svelte";

export function syncPage() {
  $effect(() => {
    document.body.classList.toggle("dark-board", theme.dark);
  });
  $effect(() => {
    const st = document.body.style,
      vars = theme.vars;
    for (const [k, v] of Object.entries(vars)) st.setProperty(k, v);
    return () => {
      for (const k of Object.keys(vars)) st.removeProperty(k);
    };
  });
  $effect(() => {
    const m = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (m) m.content = theme.board.base;
  });
  $effect(() => {
    document.title = game.title ? `${game.title} · WikiWords` : "WikiWords";
  });
}
