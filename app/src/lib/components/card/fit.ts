/* Card text: shrink a little to fit, then end at a whole sentence (or word) with an ellipsis,
   so nothing is cut mid-line. */
export function fitCardText(box: HTMLElement, el: HTMLElement, full: string) {
  const over = () => el.scrollHeight > box.clientHeight - parseFloat(getComputedStyle(box).paddingTop) * 2 + 1;
  let fs = 15;
  const size = (v: number) => {
    fs = v;
    el.style.fontSize = fs + "px";
    el.style.lineHeight = fs <= 13.5 ? "1.45" : "1.55";
  };
  el.textContent = full;
  size(15);
  while (over() && fs > 12) size(fs - 0.5);
  if (!over()) return;
  // a shorter text can go back up to a comfier size
  const grow = () => {
    while (fs < 15) {
      size(fs + 0.5);
      if (over()) {
        size(fs - 0.5);
        break;
      }
    }
  };
  const sents = full.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) || [full];
  for (let n = sents.length - 1; n >= 1; n--) {
    el.textContent = sents.slice(0, n).join("").trim();
    if (!over()) {
      grow();
      return;
    }
  }
  const words = full.split(" ");
  let lo = 1,
    hi = words.length;
  while (lo < hi) {
    const m = (lo + hi + 1) >> 1;
    el.textContent = words.slice(0, m).join(" ") + "…";
    if (over()) hi = m - 1;
    else lo = m;
  }
  el.textContent =
    words
      .slice(0, lo)
      .join(" ")
      .replace(/[,;:\-–—]+$/, "") + "…";
}
