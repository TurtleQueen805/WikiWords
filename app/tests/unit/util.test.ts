import { describe, expect, it } from "vitest";
import { fmt, fmtMB, norm, reEsc, safeUrl } from "#lib/util.ts";

describe("util", () => {
  it("norm keeps letters only, upper case", () => {
    expect(norm("Neil Armstrong!")).toBe("NEILARMSTRONG");
  });
  it("reEsc makes text match literally", () => {
    // eslint-disable-next-line security/detect-non-literal-regexp -- the point of the test
    expect(new RegExp(reEsc("a.b*c")).test("a.b*c and axbbc")).toBe(true);
    // eslint-disable-next-line security/detect-non-literal-regexp -- the point of the test
    expect(new RegExp("^" + reEsc("a.b")).test("axb")).toBe(false);
  });
  it("fmt shows minutes and seconds", () => {
    expect(fmt(0)).toBe("0:00");
    expect(fmt(75.9)).toBe("1:15");
  });
  it("fmtMB shows kilobytes and megabytes", () => {
    expect(fmtMB(2048)).toMatch(/KB/);
    expect(fmtMB(5e6)).toMatch(/MB/);
  });
  it("safeUrl only lets https links through", () => {
    expect(safeUrl("https://en.wikipedia.org/")).toBe("https://en.wikipedia.org/");
    expect(safeUrl("javascript:alert(1)")).toBe("");
    expect(safeUrl("http://example.com")).toBe("");
    expect(safeUrl(42)).toBe("");
  });
});
