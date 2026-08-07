import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { Nav } from "@/components/Nav";
import { ComicCard } from "@/components/ComicCard";
import { prisma } from "@/lib/prisma";
import { getUserComics } from "@/lib/data/comics";

const SERIES_STATUS_LABEL: Record<string, string> = {
  ONGOING: "Em andamento",
  COMPLETED: "Completa",
  ONE_SHOT: "One-shot",
  CANCELLED: "Cancelada",
  UNKNOWN: "Status desconhecido",
};

export default async function SeriesPage(props: PageProps<"/series/[id]">) {
  const { id } = await props.params;
  const session = await auth();

  const series = await prisma.series.findUnique({
    where: { id },
    include: { creators: { include: { author: true } } },
  });
  if (!series) notFound();

  const writer = series.creators.find((c) => c.role === "WRITER")?.author.name;
  const artist = series.creators.find((c) => c.role === "ARTIST")?.author.name;

  const allComics = await getUserComics(session!.user.id);
  const seriesComics = allComics.filter((c) => c.seriesId === series.id);

  return (
    <div>
      <Nav />
      <div style={{ maxWidth: 1160, margin: "0 auto", padding: "var(--space-6) clamp(20px,5vw,64px) var(--space-8)" }}>
        <Link href="/" className="btn btn-ghost" style={{ paddingLeft: 0, marginBottom: "var(--space-4)" }}>
          ← Voltar
        </Link>

        <span className="tag tag-neutral">{SERIES_STATUS_LABEL[series.status]}</span>
        <h1 style={{ margin: "var(--space-2) 0 4px", fontSize: "clamp(28px,3vw,40px)" }}>{series.title}</h1>
        {series.originalTitle && series.originalTitle !== series.title && (
          <p style={{ margin: "0 0 var(--space-2)", fontSize: 15, color: "color-mix(in srgb, var(--color-text) 60%, transparent)" }}>
            Título original: {series.originalTitle}
          </p>
        )}

        {(writer || artist) && (
          <p style={{ margin: "0 0 var(--space-4)", fontSize: 15, color: "color-mix(in srgb, var(--color-text) 70%, transparent)" }}>
            {writer && <>Roteiro: {writer}</>}
            {writer && artist && " · "}
            {artist && <>Arte: {artist}</>}
          </p>
        )}

        {series.synopsis && (
          <p style={{ fontSize: 15, lineHeight: 1.6, maxWidth: "62ch", margin: "0 0 var(--space-6)" }}>{series.synopsis}</p>
        )}

        <h6 style={{ marginBottom: "var(--space-3)" }}>
          {seriesComics.length} {seriesComics.length === 1 ? "edição na sua coleção" : "edições na sua coleção"}
        </h6>

        {seriesComics.length === 0 ? (
          <p style={{ fontSize: 14, color: "color-mix(in srgb, var(--color-text) 60%, transparent)" }}>
            Nenhuma edição desta série na sua coleção ainda.{" "}
            <Link href="/hq/novo">Adicionar uma</Link>.
          </p>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: "var(--space-6)" }}>
            {seriesComics.map((comic) => (
              <ComicCard
                key={comic.userComicId}
                comic={{
                  userComicId: comic.userComicId,
                  editionId: comic.editionId,
                  title: comic.title,
                  seriesTitle: comic.seriesTitle,
                  issueNumber: comic.issueNumber,
                  publisherName: comic.publisherName,
                  coverImageUrl: comic.coverImageUrl,
                  status: comic.status,
                  rating: comic.rating,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
