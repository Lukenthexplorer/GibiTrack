import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { Nav } from "@/components/Nav";
import { ComicForm } from "@/components/ComicForm";
import { prisma } from "@/lib/prisma";
import { getCatalogOptions } from "@/lib/data/catalog";

export default async function EditComicPage(props: PageProps<"/hq/[id]/editar">) {
  const { id } = await props.params;
  const session = await auth();

  const [edition, catalog] = await Promise.all([
    prisma.edition.findUnique({
      where: { id },
      include: {
        series: { include: { creators: { include: { author: true } } } },
        publisher: true,
        tags: { include: { tag: true } },
        userComics: { where: { userId: session!.user.id } },
      },
    }),
    getCatalogOptions(),
  ]);

  const userComic = edition?.userComics[0];
  if (!edition || !userComic) notFound();

  const writer = edition.series.creators.find((c) => c.role === "WRITER")?.author.name;
  const artist = edition.series.creators.find((c) => c.role === "ARTIST")?.author.name;

  return (
    <div>
      <Nav />
      <ComicForm
        mode="edit"
        catalog={catalog}
        cancelHref={`/hq/${edition.id}`}
        initial={{
          editionId: edition.id,
          userComicId: userComic.id,
          title: edition.title ?? edition.series.title,
          series: edition.series.title,
          issue: edition.number ?? "",
          volume: edition.volume ?? "",
          author: writer ?? "",
          artist: artist ?? "",
          publisher: edition.publisher?.name ?? "",
          year: edition.year,
          pages: edition.pageCount,
          format: edition.format,
          tags: edition.tags.map((t) => t.tag.name).join(", "),
          status: userComic.status,
          rating: userComic.rating,
          synopsis: edition.synopsis ?? "",
          coverImageUrl: edition.coverImageUrl,
          coverSource: edition.coverSource,
        }}
      />
    </div>
  );
}
