import { describe, expect, it } from "vitest";
import { computeStats, filterAndSortComics, uniqueOptions, uniqueTags, type ComicView } from "./comics";

function comic(overrides: Partial<ComicView>): ComicView {
  return {
    userComicId: overrides.userComicId ?? Math.random().toString(36),
    editionId: "ed-1",
    seriesId: "series-1",
    title: "Título",
    seriesTitle: "Série",
    issueNumber: "1",
    publisherName: "Editora X",
    coverImageUrl: null,
    status: "OWNS",
    rating: null,
    year: 2020,
    writerName: "Autor A",
    artistName: "Artista A",
    tags: [],
    ...overrides,
  };
}

const sample: ComicView[] = [
  comic({ userComicId: "1", title: "Sentinela de Aço #1", seriesTitle: "Sentinela de Aço", status: "OWNS_READ", rating: 9, publisherName: "Vetor", writerName: "Renata", year: 2019 }),
  comic({ userComicId: "2", title: "Sentinela de Aço #2", seriesTitle: "Sentinela de Aço", status: "OWNS", rating: null, publisherName: "Vetor", writerName: "Renata", year: 2020 }),
  comic({ userComicId: "3", title: "Fúria Violeta #1", seriesTitle: "Fúria Violeta", status: "WANTS", rating: null, publisherName: "Nébula", writerName: "Camila", year: 2021, tags: ["Independente"] }),
  comic({ userComicId: "4", title: "Fúria Violeta #2", seriesTitle: "Fúria Violeta", status: "OWNS_READ", rating: 7, publisherName: "Nébula", writerName: "Camila", year: 2022 }),
];

describe("computeStats", () => {
  it("counts total, read, and wanted independent of filters", () => {
    const stats = computeStats(sample);
    expect(stats.total).toBe(4);
    expect(stats.read).toBe(2);
    expect(stats.wanted).toBe(1);
  });

  it("averages only rated items", () => {
    expect(computeStats(sample).averageRating).toBe("8.0"); // (9 + 7) / 2
  });

  it("shows an em dash when nothing is rated", () => {
    expect(computeStats([comic({ rating: null })]).averageRating).toBe("—");
  });
});

describe("filterAndSortComics", () => {
  it("returns everything when no filters are active", () => {
    expect(filterAndSortComics(sample, {}).length).toBe(4);
  });

  it("filters by status", () => {
    const result = filterAndSortComics(sample, { status: "OWNS_READ" });
    expect(result.map((c) => c.userComicId).sort()).toEqual(["1", "4"]);
  });

  it("filters by search text across title and series", () => {
    const result = filterAndSortComics(sample, { q: "fúria" });
    expect(result.every((c) => c.seriesTitle === "Fúria Violeta")).toBe(true);
  });

  it("filters by minimum rating, excluding unrated items", () => {
    const result = filterAndSortComics(sample, { minRating: "8" });
    expect(result.map((c) => c.userComicId)).toEqual(["1"]);
  });

  it("filters by tag", () => {
    const result = filterAndSortComics(sample, { tag: "Independente" });
    expect(result.map((c) => c.userComicId)).toEqual(["3"]);
  });

  it("sorts by rating descending, unrated last", () => {
    const result = filterAndSortComics(sample, { sort: "rating" });
    expect(result.map((c) => c.userComicId)).toEqual(["1", "4", "2", "3"]);
  });

  it("sorts by title alphabetically by default", () => {
    const result = filterAndSortComics(sample, {});
    expect(result.map((c) => c.title)).toEqual([
      "Fúria Violeta #1",
      "Fúria Violeta #2",
      "Sentinela de Aço #1",
      "Sentinela de Aço #2",
    ]);
  });
});

describe("uniqueOptions / uniqueTags", () => {
  it("returns distinct, sorted, non-null values", () => {
    expect(uniqueOptions(sample, "publisherName")).toEqual(["Nébula", "Vetor"]);
  });

  it("collects distinct tags across all comics", () => {
    expect(uniqueTags(sample)).toEqual(["Independente"]);
  });
});
