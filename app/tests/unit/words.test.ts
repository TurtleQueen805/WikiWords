import { describe, expect, it } from "vitest";
import { FALLBACK } from "#lib/constants.ts";
import { extract, makeInfo, stem } from "#lib/words.ts";
import { norm } from "#lib/util.ts";

describe("stem", () => {
  it("turns common plurals into singulars", () => {
    expect(stem("CITIES")).toBe("CITY");
    expect(stem("BOXES")).toBe("BOX");
    expect(stem("PLANETS")).toBe("PLANET");
  });
  it("leaves words that only look plural", () => {
    expect(stem("GLASS")).toBe("GLASS");
    expect(stem("BUS")).toBe("BUS");
  });
});

describe("extract", () => {
  const words = extract(FALLBACK.text);

  it("finds the names and terms that matter, best first", () => {
    expect(words).toContain("Armstrong");
    expect(words).toContain("Aldrin");
    expect(words.length).toBeGreaterThan(10);
    expect(words.length).toBeLessThanOrEqual(40);
  });
  it("skips short words and stop words", () => {
    for (const w of words) expect(norm(w).length).toBeGreaterThanOrEqual(4);
    expect(words.map(w => w.toLowerCase())).not.toContain("the");
  });
  it("ignores the reference section", () => {
    const text = FALLBACK.text + "\n\nReferences\nZanzibarian Quokkalopolis Zanzibarian Quokkalopolis\n";
    expect(extract(text)).not.toContain("Quokkalopolis");
  });
});

describe("makeInfo", () => {
  const words = extract(FALLBACK.text);
  const info = makeInfo({ text: FALLBACK.text, url: "https://en.wikipedia.org/wiki/Apollo_11" }, words);

  it("writes a short summary from the opening sentences", () => {
    expect(info.summary.startsWith("Apollo 11 was the American spaceflight")).toBe(true);
    expect(info.summary.length).toBeLessThan(600);
  });
  it("finds a fact sentence that mentions each word", () => {
    const fact = info.facts[norm("Aldrin")];
    expect(fact).toMatch(/Aldrin/);
    expect(info.summary).not.toContain(fact);
  });
  it("keeps the source link", () => {
    expect(info.url).toBe("https://en.wikipedia.org/wiki/Apollo_11");
  });
});
