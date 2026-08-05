import { prisma } from "@/lib/prisma";
import type { CollectionStatus } from "@/generated/prisma/enums";

export interface ComicView {
  userComicId: string;
  editionId: string;
  seriesId: string;
  title: string;
  seriesTitle: string;
  issueNumber: string | null;
  publisherName: string | null;
  coverImageUrl: string | null;
  status: CollectionStatus;
  rating: number | null;
  year: number | null;
  writerName: string | null;
  artistName: string | null;
  tags: string[];
}

export async function getUserComics(userId: string): Promise<ComicView[]> {
  const rows = await prisma.userComic.findMany({
    where: { userId },
    orderBy: { addedAt: "desc" },
    include: {
      edition: {
        include: {
          series: { include: { creators: { include: { author: true } } } },
          publisher: true,
          tags: { include: { tag: true } },
        },
      },
    },
  });

  return rows.map((row) => {
    const { edition } = row;
    const writer = edition.series.creators.find((c) => c.role === "WRITER")?.author.name ?? null;
    const artist = edition.series.creators.find((c) => c.role === "ARTIST")?.author.name ?? null;

    return {
      userComicId: row.id,
      editionId: edition.id,
      seriesId: edition.seriesId,
      title: edition.title ?? edition.series.title,
      seriesTitle: edition.series.title,
      issueNumber: edition.number,
      publisherName: edition.publisher?.name ?? null,
      coverImageUrl: edition.coverImageUrl,
      status: row.status,
      rating: row.rating,
      year: edition.year,
      writerName: writer,
      artistName: artist,
      tags: edition.tags.map((t) => t.tag.name),
    };
  });
}

export interface CollectionStats {
  total: number;
  read: number;
  wanted: number;
  averageRating: string;
}

export function computeStats(comics: ComicView[]): CollectionStats {
  const read = comics.filter((c) => c.status === "OWNS_READ").length;
  const wanted = comics.filter((c) => c.status === "WANTS").length;
  const rated = comics.filter((c) => c.rating != null);
  const averageRating = rated.length
    ? (rated.reduce((sum, c) => sum + (c.rating ?? 0), 0) / rated.length).toFixed(1)
    : "—";

  return { total: comics.length, read, wanted, averageRating };
}

export function uniqueOptions(comics: ComicView[], field: "seriesTitle" | "publisherName" | "writerName") {
  const seen = new Set<string>();
  const options: string[] = [];
  for (const comic of comics) {
    const value = comic[field];
    if (value && !seen.has(value)) {
      seen.add(value);
      options.push(value);
    }
  }
  return options.sort((a, b) => a.localeCompare(b));
}

export function uniqueTags(comics: ComicView[]) {
  const seen = new Set<string>();
  for (const comic of comics) for (const tag of comic.tags) seen.add(tag);
  return Array.from(seen).sort((a, b) => a.localeCompare(b));
}

export interface ComicFilters {
  q?: string;
  status?: string;
  series?: string;
  publisher?: string;
  author?: string;
  tag?: string;
  minRating?: string;
  sort?: string;
}

export function filterAndSortComics(comics: ComicView[], filters: ComicFilters): ComicView[] {
  const q = filters.q?.trim().toLowerCase();
  const minRating = filters.minRating ? Number(filters.minRating) : undefined;

  let list = comics.filter((c) => {
    if (q && !c.title.toLowerCase().includes(q) && !c.seriesTitle.toLowerCase().includes(q)) return false;
    if (filters.status && filters.status !== "all" && c.status !== filters.status) return false;
    if (filters.series && filters.series !== "all" && c.seriesTitle !== filters.series) return false;
    if (filters.publisher && filters.publisher !== "all" && c.publisherName !== filters.publisher) return false;
    if (filters.author && filters.author !== "all" && c.writerName !== filters.author) return false;
    if (filters.tag && filters.tag !== "all" && !c.tags.includes(filters.tag)) return false;
    if (minRating != null && (c.rating ?? -1) < minRating) return false;
    return true;
  });

  if (filters.sort === "rating") {
    list = list.slice().sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1));
  } else if (filters.sort === "year") {
    list = list.slice().sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
  } else {
    list = list.slice().sort((a, b) => a.title.localeCompare(b.title));
  }

  return list;
}
