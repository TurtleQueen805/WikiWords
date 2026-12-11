/* A wrapping row of chips, and the chip look for things that aren't a single button. */
import * as stylex from "@stylexjs/stylex";

export const chipLook = stylex.create({
  row: { display: "flex", flexWrap: "wrap", gap: 8 },
  chip: {
    height: 38,
    borderRadius: 99,
    backgroundColor: { default: "rgba(255,255,255,.1)", ":hover": "rgba(255,255,255,.18)" },
    borderWidth: 1.5,
    borderStyle: "solid",
    borderColor: "rgba(255,255,255,.18)",
    fontWeight: 600,
    fontSize: 14,
  },
});
