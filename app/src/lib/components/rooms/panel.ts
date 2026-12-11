/* The Host and Join boxes on the Play together screen. */
import * as stylex from "@stylexjs/stylex";

export const panel = stylex.create({
  box: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    padding: 14,
    borderRadius: 16,
    backgroundColor: "rgba(0,0,0,.18)",
    borderWidth: 1.5,
    borderStyle: "solid",
    borderColor: "rgba(255,255,255,.12)",
  },
  lab: { margin: 0 },
  btn: { marginTop: "auto" },
});
