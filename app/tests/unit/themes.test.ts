import { describe, expect, it, vi } from "vitest";
import type { Theme } from "#lib/types.ts";

const theme = (id: string, titles: string[], words: string[]): Theme => ({
  id,
  name: id,
  icon: "★",
  match: { titles, words },
  colors: { background: "#000", letter: "#fff" },
});
vi.mock("virtual:themes", () => ({
  default: [
    theme("space", ["outer space"], ["space", "planet"]),
    theme("deep-space", [], ["deep space"]),
    theme("cats", ["cat"], ["cat"]),
  ],
}));
const { themeFor } = await import("#lib/themes.ts");

describe("themeFor", () => {
  it("prefers an exact title", () => {
    expect(themeFor("Outer Space")?.id).toBe("space");
    expect(themeFor("Cat")?.id).toBe("cats");
  });
  it("picks the longest whole-word match", () => {
    expect(themeFor("Deep space exploration")?.id).toBe("deep-space");
  });
  it("matches plurals", () => {
    expect(themeFor("Planets of the Solar System")?.id).toBe("space");
    expect(themeFor("Big cats")?.id).toBe("cats");
  });
  it("needs a whole word", () => {
    expect(themeFor("Catalonia")).toBeNull();
    expect(themeFor("")).toBeNull();
  });
});
