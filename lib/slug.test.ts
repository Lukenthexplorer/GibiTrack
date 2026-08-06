import { describe, expect, it } from "vitest";
import { slugify } from "./slug";

describe("slugify", () => {
  it("lowercases and strips accents", () => {
    expect(slugify("Edição de Luxo")).toBe("edicao-de-luxo");
  });

  it("collapses non-alphanumeric runs into a single hyphen", () => {
    expect(slugify("Ficção  científica!!")).toBe("ficcao-cientifica");
  });

  it("trims leading/trailing hyphens", () => {
    expect(slugify("  -Super-herói-  ")).toBe("super-heroi");
  });

  it("returns an empty string for input with no alphanumeric characters", () => {
    expect(slugify("!!!")).toBe("");
  });
});
