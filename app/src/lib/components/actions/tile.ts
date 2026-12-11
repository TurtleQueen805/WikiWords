/* The look shared by the action buttons and the Effects picker: a row on wide screens,
   a tile with the icon over the label in the phone footer. */
import * as stylex from "@stylexjs/stylex";
import { bp, c } from "../../styles/tokens.stylex";

export const tile = stylex.create({
  tile: {
    flexDirection: { default: "row", [bp.mobile]: "column" },
    justifyContent: "center",
    gap: { default: 6, [bp.mobile]: 3 },
    height: { default: 44, [bp.mobile]: 58 },
    paddingInline: { default: 16, [bp.mobile]: 2 },
    fontSize: { default: "inherit", [bp.mobile]: 12 },
    fontWeight: { default: 800, [bp.mobile]: 700 },
    borderRadius: 14,
  },
  /** spans both columns on wide screens */
  wide: { gridColumn: { default: "1 / -1", [bp.drawer]: "auto", [bp.mobile]: "auto" } },
  ico: { color: c.icoAccent, width: { default: 20, [bp.mobile]: 22 }, height: { default: 20, [bp.mobile]: 22 } },
});
