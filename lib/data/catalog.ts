import { prisma } from "@/lib/prisma";

export async function getCatalogOptions() {
  const [series, publishers, authors, tags] = await Promise.all([
    prisma.series.findMany({ select: { title: true }, orderBy: { title: "asc" } }),
    prisma.publisher.findMany({ select: { name: true }, orderBy: { name: "asc" } }),
    prisma.author.findMany({ select: { name: true }, orderBy: { name: "asc" } }),
    prisma.tag.findMany({ select: { name: true }, orderBy: { name: "asc" } }),
  ]);

  return {
    seriesTitles: series.map((s) => s.title),
    publisherNames: publishers.map((p) => p.name),
    authorNames: authors.map((a) => a.name),
    tagNames: tags.map((t) => t.name),
  };
}
