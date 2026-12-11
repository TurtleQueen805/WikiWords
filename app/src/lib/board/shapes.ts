/* Canvas drawing primitives: letters, rounded word capsules and highlighted cells. */
import { prefs } from "../state/prefs.svelte";
import { E, cellXY } from "./core";
import { shade } from "./ink";

export const ctx = () => E.ctx!;

export function glyph(ch: string, x: number, y: number, size: number, stroke: string | null | undefined) {
  const c = ctx(),
    face = c.fillStyle as string;
  if (prefs.letters3d) {
    const d = Math.max(1.5, size * 0.055),
      n = Math.max(3, Math.round(d));
    c.save();
    c.shadowColor = "transparent";
    c.fillStyle = stroke || shade(face);
    for (let i = n; i >= 1; i--) {
      const o = (d * i) / n;
      c.fillText(ch, x + o * 0.55, y + o);
    }
    c.restore();
  }
  if (stroke) {
    c.save();
    c.lineJoin = "round";
    c.lineWidth = Math.max(1.5, size * 0.07);
    c.strokeStyle = stroke;
    c.strokeText(ch, x, y);
    c.restore();
  }
  c.fillText(ch, x, y);
}
export function capsule(a: number, b: number, w: number, style: string | CanvasGradient, dash?: number[]) {
  const c = ctx(),
    [x1, y1] = cellXY(a),
    [x2, y2] = cellXY(b);
  c.save();
  c.lineCap = "round";
  c.lineWidth = w;
  c.strokeStyle = style;
  if (dash) {
    c.setLineDash(dash);
    c.lineWidth = 2.5;
  }
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
  c.restore();
}
export function tiles(cells: number[], color: string, inset: number) {
  const c = ctx(),
    s = E.B.cell;
  c.fillStyle = color;
  for (const i of cells) {
    const [x, y] = cellXY(i),
      h = s * (0.5 - inset);
    c.beginPath();
    if (c.roundRect) c.roundRect(x - h, y - h, h * 2, h * 2, s * 0.12);
    else c.rect(x - h, y - h, h * 2, h * 2);
    c.fill();
  }
}
