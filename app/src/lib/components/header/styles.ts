/* Shared looks for things in the header bar. */
import * as stylex from "@stylexjs/stylex";
import { bp } from "../../styles/tokens.stylex";

export const hdr = stylex.create({
  /** square header buttons shrink on small phones */
  iconBtn: {
    width: { default: null, [bp.small]: 40, [bp.tiny]: 36 }, height: { default: null, [bp.small]: 40, [bp.tiny]: 36 },
    paddingInline: { default: null, [bp.small]: 0 },
  },
  /** with a topic theme, header buttons and pills tint from the header's text colour */
  themed: {
    backgroundColor: "color-mix(in srgb, currentColor 14%, transparent)",
    borderColor: "color-mix(in srgb, currentColor 28%, transparent)",
    color: "inherit",
  },
  pillTiny: { paddingInline: { default: null, [bp.tiny]: 6 }, gap: { default: null, [bp.tiny]: 3 } },
});
