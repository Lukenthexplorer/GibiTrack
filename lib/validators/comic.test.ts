import { describe, expect, it } from "vitest";
import { comicFormSchema } from "./comic";

const baseInput = {
  title: "Sentinela de Aço #1",
  status: "OWNS",
  format: "OTHER",
};

describe("comicFormSchema", () => {
  it("requires a non-empty title", () => {
    const result = comicFormSchema.safeParse({ ...baseInput, title: "" });
    expect(result.success).toBe(false);
  });

  it("accepts a minimal valid submission with defaults applied", () => {
    const result = comicFormSchema.safeParse(baseInput);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.status).toBe("OWNS");
      expect(result.data.format).toBe("OTHER");
      expect(result.data.rating).toBeUndefined();
    }
  });

  it("treats empty-string optional fields as absent", () => {
    const result = comicFormSchema.safeParse({ ...baseInput, year: "", pages: "", series: "" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.year).toBeUndefined();
      expect(result.data.pages).toBeUndefined();
      expect(result.data.series).toBeUndefined();
    }
  });

  it("coerces numeric strings for year/pages", () => {
    const result = comicFormSchema.safeParse({ ...baseInput, year: "2019", pages: "32" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.year).toBe(2019);
      expect(result.data.pages).toBe(32);
    }
  });

  it("accepts a rating on the 0-10 half-point scale", () => {
    const result = comicFormSchema.safeParse({ ...baseInput, rating: "9.5" });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.rating).toBe(9.5);
  });

  it("rejects a rating outside 0-10", () => {
    expect(comicFormSchema.safeParse({ ...baseInput, rating: "10.5" }).success).toBe(false);
    expect(comicFormSchema.safeParse({ ...baseInput, rating: "-1" }).success).toBe(false);
  });

  it("rejects a rating that isn't a multiple of 0.5", () => {
    const result = comicFormSchema.safeParse({ ...baseInput, rating: "7.3" });
    expect(result.success).toBe(false);
  });

  it("rejects an unknown status or format", () => {
    expect(comicFormSchema.safeParse({ ...baseInput, status: "READING" }).success).toBe(false);
    expect(comicFormSchema.safeParse({ ...baseInput, format: "VHS" }).success).toBe(false);
  });
});
