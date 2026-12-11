import { describe, expect, it } from "vitest";
import { cfg, generate, makeRng } from "#lib/puzzle.ts";

const WORDS = ["Armstrong", "Aldrin", "Columbia", "Eagle", "Saturn", "Kennedy", "Moon", "lunar"];

describe("cfg", () => {
  it("grows the grid and the directions with the word count", () => {
    expect(cfg(8)).toMatchObject({ n: 10, name: "Chill", dirText: "across and down" });
    expect(cfg(12)).toMatchObject({ n: 13, name: "Classic" });
    expect(cfg(30)).toMatchObject({ n: 20, name: "Epic", dirText: "every direction, even backwards" });
  });
});

describe("makeRng", () => {
  it("gives the same numbers for the same seed", () => {
    const a = makeRng(42),
      b = makeRng(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
  it("stays between 0 and 1", () => {
    const r = makeRng(7);
    for (let i = 0; i < 1000; i++) expect(r()).toSatisfy((x: number) => x >= 0 && x < 1);
  });
});

describe("generate", () => {
  const { N, grid, placed } = generate(WORDS, 12, 1234);

  it("builds a square grid of letters", () => {
    expect(grid).toHaveLength(N);
    for (const row of grid) {
      expect(row).toHaveLength(N);
      for (const ch of row) expect(ch).toMatch(/^[A-Z]$/);
    }
  });
  it("places every word where its letters are", () => {
    expect(placed).toHaveLength(WORDS.length);
    for (const p of placed) {
      const spelled = p.cells.map(i => grid[Math.floor(i / N)][i % N]).join("");
      expect(spelled).toBe(p.w);
    }
  });
  it("places words in a straight line", () => {
    for (const p of placed) {
      const step = p.cells[1] - p.cells[0];
      p.cells.forEach((c, i) => i && expect(c - p.cells[i - 1]).toBe(step));
    }
  });
  it("builds the exact same puzzle from the same seed", () => {
    expect(generate(WORDS, 12, 1234)).toEqual({ N, grid, placed });
  });
});
