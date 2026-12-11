/* Shared looks for the Downloads lists. */
import * as stylex from "@stylexjs/stylex";
import { c } from "../../styles/tokens.stylex";

export const list = stylex.create({
  ul: {
    listStyle: "none",
    marginBottom: 0,
    marginInline: 0,
    padding: 0,
    display: "flex",
    flexDirection: "column",
    overflow: "auto",
  },
  empty: { color: c.mute, fontSize: 14, paddingBlock: 8, paddingInline: 2 },
});
