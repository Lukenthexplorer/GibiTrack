import { describe, expect, it } from "vitest";
import { formatRating } from "./format";

describe("formatRating", () => {
  it("formats to one decimal place", () => {
    expect(formatRating(9)).toBe("9.0");
    expect(formatRating(7.5)).toBe("7.5");
  });

  it("returns an empty string for null (no rating yet)", () => {
    expect(formatRating(null)).toBe("");
  });

  it("formats 0 as a real rating, not as missing", () => {
    expect(formatRating(0)).toBe("0.0");
  });
});
