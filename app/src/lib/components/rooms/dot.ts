/* The little coloured dot that marks a player. */
import * as stylex from "@stylexjs/stylex";

export const dot = stylex.create({
  dot: { width: 10, height: 10, borderRadius: "50%", flex: "none", fontStyle: "normal" },
  color: (pc: string) => ({ backgroundColor: pc }),
});
