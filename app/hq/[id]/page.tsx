import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { Nav } from "@/components/Nav";
import { StatusSegmentedControl } from "@/components/StatusSegmentedControl";
import { DeleteComicButton } from "@/components/DeleteComicButton";
import { prisma } from "@/lib/prisma";
import { FORMAT_LABEL, STATUS_LABEL, STATUS_TAG_CLASS, formatRating } from "@/lib/format";

export default async function ComicDetailPage(props: PageProps<"/hq/[id]">) {
  const { id } = await props.params;
  const session = await auth();

  const edition = await prisma.edition.findUnique({
    where: { id },
    include: {
      series: { include: { creators: { include: { author: true } } } },
      publisher: true,
      userComics: {
        where: { userId: session!.user.id },
        include: { readings: { orderBy: { readAt: "desc" } } },
      },
    },
  });

  const userComic = edition?.userComics[0];
  if (!edition || !userComic) notFound();

  const writer = edition.series.creators.find((c) => c.role === "WRITER")?.author.name;
  const artist = edition.series.creators.find((c) => c.role === "ARTIST")?.author.name;
  const title = edition.title ?? edition.series.title;

  const facts = [
    { label: "Autor", value: writer ?? "—" },
    { label: "Arte", value: artist ?? "—" },
    { label: "Editora", value: edition.publisher?.name ?? "—" },
    { label: "Ano", value: edition.year ?? "—" },
    { label: "Páginas", value: edition.pageCount ?? "—" },
    { label: "Formato", value: FORMAT_LABEL[edition.format] },
  ];

  return (
    <div>
      <Nav />
      <div style={{ maxWidth: 1160, margin: "0 auto", padding: "var(--space-6) clamp(20px,5vw,64px) var(--space-8)" }}>
        <Link href="/" className="btn btn-ghost" style={{ paddingLeft: 0, marginBottom: "var(--space-4)" }}>
          ← Voltar
        </Link>
        <div style={{ display: "grid", gridTemplateColumns: "minmax(240px,320px) 1fr", gap: "var(--space-8)", alignItems: "start" }}>
          <div style={{ position: "relative", aspectRatio: "2/3", borderRadius: "var(--radius-md)", overflow: "hidden", boxShadow: "var(--shadow-md)" }}>
            {edition.coverImageUrl ? (
              <img src={edition.coverImageUrl} alt={`Capa: ${title}`} className="halftone" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <div
                className="halftone"
                style={{ width: "100%", height: "100%", background: "var(--color-neutral-200)", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "var(--space-3)" }}
              >
                Capa: {title}
              </div>
            )}
          </div>

          <div>
            <span className={STATUS_TAG_CLASS[userComic.status]}>{STATUS_LABEL[userComic.status]}</span>
            <h1 style={{ margin: "var(--space-2) 0 4px", fontSize: "clamp(28px,3vw,40px)" }}>{title}</h1>
            <p style={{ margin: "0 0 var(--space-4)", fontSize: 16, color: "color-mix(in srgb, var(--color-text) 70%, transparent)" }}>
              {edition.series.title}{edition.number ? ` · edição #${edition.number}` : ""}
            </p>

            {userComic.rating != null ? (
              <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: "var(--space-4)" }}>
                <span style={{ fontFamily: "var(--font-heading)", fontWeight: 600, fontSize: 36, color: "var(--color-accent-700)" }}>
                  {formatRating(userComic.rating)}
                </span>
                <span style={{ fontSize: 13, color: "color-mix(in srgb, var(--color-text) 60%, transparent)" }}>/ 10</span>
              </div>
            ) : (
              <p style={{ margin: "0 0 var(--space-4)", fontSize: 13, color: "color-mix(in srgb, var(--color-text) 55%, transparent)" }}>
                Sem nota ainda
              </p>
            )}

            <div style={{ marginBottom: "var(--space-4)" }}>
              <StatusSegmentedControl userComicId={userComic.id} status={userComic.status} />
            </div>

            {edition.synopsis && (
              <p style={{ fontSize: 15, lineHeight: 1.6, maxWidth: "62ch", margin: "0 0 var(--space-6)" }}>{edition.synopsis}</p>
            )}

            <div style={{ padding: "14px 0", borderTop: "1px solid var(--color-divider)", borderBottom: "1px solid var(--color-divider)", maxWidth: 420 }}>
              {facts.map((fact) => (
                <p key={fact.label} className="fact-row" style={{ padding: "4px 0" }}>
                  <span style={{ color: "color-mix(in srgb, var(--color-text) 65%, transparent)" }}>{fact.label}</span>
                  <span className="leader" />
                  <span style={{ fontFamily: "var(--font-heading)", fontWeight: 600, fontSize: 15.5 }}>{fact.value}</span>
                </p>
              ))}
            </div>

            {userComic.readings.length > 0 && (
              <div style={{ marginTop: "var(--space-6)" }}>
                <h6>Histórico de leitura</h6>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14 }}>
                  {userComic.readings.map((r) => (
                    <li key={r.id}>{new Date(r.readAt).toLocaleDateString("pt-BR")}</li>
                  ))}
                </ul>
              </div>
            )}

            <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-6)" }}>
              <Link href={`/hq/${edition.id}/editar`} className="btn btn-secondary">Editar</Link>
              <DeleteComicButton userComicId={userComic.id} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
