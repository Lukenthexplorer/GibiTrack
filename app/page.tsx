import Link from "next/link";
import { auth } from "@/auth";
import { Nav } from "@/components/Nav";
import { ComicCard } from "@/components/ComicCard";
import { AutoSubmitForm } from "@/components/AutoSubmitForm";
import {
  computeStats,
  filterAndSortComics,
  getUserComics,
  uniqueOptions,
  uniqueTags,
} from "@/lib/data/comics";

function asString(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

const PAGE_SIZE = 60;

export default async function HomePage(props: PageProps<"/">) {
  const session = await auth();
  const searchParams = await props.searchParams;

  const q = asString(searchParams.q);
  const status = asString(searchParams.status) ?? "all";
  const series = asString(searchParams.series) ?? "all";
  const publisher = asString(searchParams.publisher) ?? "all";
  const author = asString(searchParams.author) ?? "all";
  const tag = asString(searchParams.tag) ?? "all";
  const minRating = asString(searchParams.minRating) ?? "all";
  const sort = asString(searchParams.sort) ?? "title";
  const page = Math.max(1, Number(asString(searchParams.page)) || 1);

  const comics = await getUserComics(session!.user.id);
  const stats = computeStats(comics);
  const filtered = filterAndSortComics(comics, {
    q,
    status,
    series,
    publisher,
    author,
    tag,
    minRating: minRating === "all" ? undefined : minRating,
    sort,
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function pageHref(targetPage: number) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status !== "all") params.set("status", status);
    if (series !== "all") params.set("series", series);
    if (publisher !== "all") params.set("publisher", publisher);
    if (author !== "all") params.set("author", author);
    if (tag !== "all") params.set("tag", tag);
    if (minRating !== "all") params.set("minRating", minRating);
    if (sort !== "title") params.set("sort", sort);
    if (targetPage > 1) params.set("page", String(targetPage));
    const qs = params.toString();
    return qs ? `/?${qs}` : "/";
  }

  const seriesOptions = uniqueOptions(comics, "seriesTitle");
  const publisherOptions = uniqueOptions(comics, "publisherName");
  const authorOptions = uniqueOptions(comics, "writerName");
  const tagOptions = uniqueTags(comics);

  const hasActiveFilters =
    Boolean(q) || status !== "all" || series !== "all" || publisher !== "all" ||
    author !== "all" || tag !== "all" || minRating !== "all";

  const selectStyle = {
    minHeight: 36,
    padding: "6px 10px",
    fontSize: 13,
    fontFamily: "var(--font-body)",
    color: "var(--color-text)",
    background: "var(--color-surface)",
    border: "1px solid var(--color-divider)",
    borderRadius: "var(--radius-md)",
  } as const;

  return (
    <div>
      <Nav search={q} />
      <div style={{ maxWidth: 1400, margin: "0 auto", padding: "var(--space-8) clamp(20px,5vw,64px) var(--space-6)" }}>
        <span
          style={{
            display: "block",
            fontSize: 13,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "color-mix(in srgb, var(--color-text) 70%, transparent)",
            marginBottom: 8,
          }}
        >
          Seu acervo
        </span>
        <h1 style={{ fontSize: "clamp(32px,4vw,48px)" }}>Sua coleção de HQs</h1>

        <div style={{ marginTop: "var(--space-6)" }}>
          <hr style={{ height: 5, border: 0, margin: 0, borderTop: "2px solid var(--color-text)", borderBottom: "1px solid var(--color-text)" }} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: "10px 40px", padding: "14px 0" }}>
            <p className="fact-row"><span>Total de HQs</span><span className="leader" /><span className="value" style={{ color: "var(--color-accent-700)" }}>{stats.total}</span></p>
            <p className="fact-row"><span>Tenho e li</span><span className="leader" /><span className="value">{stats.read}</span></p>
            <p className="fact-row"><span>Na lista de desejos</span><span className="leader" /><span className="value">{stats.wanted}</span></p>
            <p className="fact-row"><span>Nota média</span><span className="leader" /><span className="value">{stats.averageRating}</span></p>
          </div>
          <hr style={{ height: 0, border: 0, borderTop: "1px solid var(--color-text)", margin: 0 }} />
        </div>

        <AutoSubmitForm action="/">
          {q && <input type="hidden" name="q" value={q} />}
          <div className="seg">
            {[
              ["all", "Todas"],
              ["OWNS", "Tem"],
              ["WANTS", "Deseja"],
              ["OWNS_READ", "Tem e leu"],
            ].map(([value, label]) => (
              <label key={value} className="seg-opt">
                <input type="radio" name="status" value={value} defaultChecked={status === value} />
                <span>{label}</span>
              </label>
            ))}
          </div>

          <select name="series" defaultValue={series} style={selectStyle}>
            <option value="all">Todas as séries</option>
            {seriesOptions.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select name="publisher" defaultValue={publisher} style={selectStyle}>
            <option value="all">Todas as editoras</option>
            {publisherOptions.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <select name="author" defaultValue={author} style={selectStyle}>
            <option value="all">Todos os autores</option>
            {authorOptions.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
          {tagOptions.length > 0 && (
            <select name="tag" defaultValue={tag} style={selectStyle}>
              <option value="all">Todas as tags</option>
              {tagOptions.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          )}
          <select name="minRating" defaultValue={minRating} style={selectStyle}>
            <option value="all">Qualquer nota</option>
            <option value="8">8+</option>
            <option value="6">6+</option>
            <option value="4">4+</option>
          </select>
          <select name="sort" defaultValue={sort} style={{ ...selectStyle, marginLeft: "auto" }}>
            <option value="title">Ordenar: Título</option>
            <option value="rating">Ordenar: Nota</option>
            <option value="year">Ordenar: Ano</option>
          </select>
        </AutoSubmitForm>

        {stats.total === 0 && (
          <div style={{ maxWidth: 460, margin: "calc(var(--space-8) * 1.5) auto 0", textAlign: "center" }}>
            <h3>Sua estante ainda está vazia</h3>
            <p style={{ fontSize: 14, color: "color-mix(in srgb, var(--color-text) 70%, transparent)" }}>
              Comece a catalogar as HQs que você tem, já leu ou deseja conseguir.
            </p>
            <Link href="/hq/novo" className="btn btn-primary">+ Adicionar primeira HQ</Link>
          </div>
        )}

        {stats.total > 0 && filtered.length === 0 && (
          <div style={{ maxWidth: 460, margin: "calc(var(--space-8) * 1.5) auto 0", textAlign: "center" }}>
            <h3>Nenhuma HQ encontrada</h3>
            <p style={{ fontSize: 14, color: "color-mix(in srgb, var(--color-text) 70%, transparent)" }}>
              Nenhum item bate com os filtros e a busca atuais.
            </p>
            {hasActiveFilters && <Link href="/" className="btn btn-secondary">Limpar filtros</Link>}
          </div>
        )}

        {filtered.length > 0 && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: "var(--space-6)", marginTop: "var(--space-6)" }}>
            {pageItems.map((comic) => (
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

        {totalPages > 1 && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "var(--space-4)", marginTop: "var(--space-8)" }}>
            {currentPage > 1 ? (
              <Link href={pageHref(currentPage - 1)} className="btn btn-secondary">← Anterior</Link>
            ) : (
              <span className="btn btn-secondary" aria-disabled style={{ opacity: 0.45, pointerEvents: "none" }}>← Anterior</span>
            )}
            <span style={{ fontSize: 13, color: "color-mix(in srgb, var(--color-text) 65%, transparent)" }}>
              Página {currentPage} de {totalPages}
            </span>
            {currentPage < totalPages ? (
              <Link href={pageHref(currentPage + 1)} className="btn btn-secondary">Próxima →</Link>
            ) : (
              <span className="btn btn-secondary" aria-disabled style={{ opacity: 0.45, pointerEvents: "none" }}>Próxima →</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
