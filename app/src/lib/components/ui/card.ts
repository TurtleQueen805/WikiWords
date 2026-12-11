/* The glass panel look shared by the side panels (words, facts, room). */
import * as stylex from "@stylexjs/stylex";
import { bp, c, space } from "../../styles/tokens.stylex";

export const card = stylex.create({
  card: {
    backgroundColor: c.panel,
    borderWidth: 1.5,
    borderStyle: "solid",
    borderColor: c.line,
    borderRadius: space.radius,
    padding: { default: 14, [bp.mobile]: 10 },
    backdropFilter: "blur(6px)",
  },
});
