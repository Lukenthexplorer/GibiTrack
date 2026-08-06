import Link from "next/link";
import { CoverUploadField } from "@/components/CoverUploadField";
import { DeleteComicButton } from "@/components/DeleteComicButton";
import { upsertComicAction } from "@/lib/actions/comics";
import { COLLECTION_STATUSES, COMIC_FORMATS } from "@/lib/validators/comic";
import { FORMAT_LABEL, STATUS_LABEL } from "@/lib/format";
import type { CollectionStatus, ComicFormat, CoverSource } from "@/generated/prisma/enums";

export interface ComicFormInitialValues {
  editionId?: string;
  userComicId?: string;
  title?: string;
  series?: string;
  issue?: string;
  volume?: string;
  author?: string;
  artist?: string;
  publisher?: string;
  year?: number | null;
  pages?: number | null;
  format?: ComicFormat;
  tags?: string;
  status?: CollectionStatus;
  rating?: number | null;
  synopsis?: string;
  coverImageUrl?: string | null;
  coverSource?: CoverSource | null;
}

interface CatalogOptions {
  seriesTitles: string[];
  publisherNames: string[];
  authorNames: string[];
  tagNames: string[];
}

export function ComicForm({
  mode,
  initial,
  catalog,
  cancelHref,
}: {
  mode: "add" | "edit";
  initial: ComicFormInitialValues;
  catalog: CatalogOptions;
  cancelHref: string;
}) {
  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: "var(--space-6) clamp(20px,5vw,64px) var(--space-8)" }}>
      <Link href={cancelHref} className="btn btn-ghost" style={{ paddingLeft: 0, marginBottom: "var(--space-4)" }}>
        ← Cancelar
      </Link>
      <h1 style={{ margin: "0 0 var(--space-6)", fontSize: "clamp(26px,3vw,34px)" }}>
        {mode === "add" ? "Adicionar nova HQ" : "Editar HQ"}
      </h1>

      <form action={upsertComicAction} style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: "var(--space-8)", alignItems: "start" }}>
        {initial.editionId && <input type="hidden" name="editionId" value={initial.editionId} />}
        {initial.userComicId && <input type="hidden" name="userComicId" value={initial.userComicId} />}

        <div>
          <CoverUploadField initialUrl={initial.coverImageUrl} initialSource={initial.coverSource} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "var(--space-3)" }}>
            <div className="field">
              <label htmlFor="title">Título</label>
              <input className="input" id="title" name="title" defaultValue={initial.title} placeholder="Ex: O Espectro Urbano" required />
            </div>
            <div className="field">
              <label htmlFor="issue">Nº da edição</label>
              <input className="input" id="issue" name="issue" defaultValue={initial.issue ?? ""} placeholder="1" />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "var(--space-3)" }}>
            <div className="field">
              <label htmlFor="series">Série</label>
              <input className="input" id="series" name="series" list="series-options" defaultValue={initial.series ?? ""} placeholder="Ex: O Espectro Urbano" />
            </div>
            <div className="field">
              <label htmlFor="volume">Volume</label>
              <input className="input" id="volume" name="volume" defaultValue={initial.volume ?? ""} placeholder="Vol. 1" />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
            <div className="field">
              <label htmlFor="author">Autor (roteiro)</label>
              <input className="input" id="author" name="author" list="author-options" defaultValue={initial.author ?? ""} />
            </div>
            <div className="field">
              <label htmlFor="artist">Arte</label>
              <input className="input" id="artist" name="artist" list="author-options" defaultValue={initial.artist ?? ""} />
            </div>
          </div>
          <p style={{ margin: "-8px 0 0", fontSize: 12, color: "color-mix(in srgb, var(--color-text) 55%, transparent)" }}>
            Autor e arte pertencem à série &ldquo;{initial.series || initial.title || "esta obra"}&rdquo; — mudar aqui atualiza
            todas as edições dessa série, não só esta.
          </p>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "var(--space-3)" }}>
            <div className="field">
              <label htmlFor="publisher">Editora</label>
              <input className="input" id="publisher" name="publisher" list="publisher-options" defaultValue={initial.publisher ?? ""} />
            </div>
            <div className="field">
              <label htmlFor="year">Ano</label>
              <input className="input" id="year" name="year" type="number" defaultValue={initial.year ?? ""} />
            </div>
            <div className="field">
              <label htmlFor="pages">Páginas</label>
              <input className="input" id="pages" name="pages" type="number" defaultValue={initial.pages ?? ""} />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "var(--space-3)" }}>
            <div className="field">
              <label htmlFor="format">Formato</label>
              <select className="input" id="format" name="format" defaultValue={initial.format ?? "OTHER"}>
                {COMIC_FORMATS.map((f) => (
                  <option key={f} value={f}>{FORMAT_LABEL[f]}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="tags">Tags (separadas por vírgula)</label>
              <input className="input" id="tags" name="tags" list="tag-options" defaultValue={initial.tags ?? ""} placeholder="Super-herói, Independente" />
            </div>
          </div>

          <div className="field">
            <label>Status</label>
            <div className="seg">
              {COLLECTION_STATUSES.map((s) => (
                <label key={s} className="seg-opt">
                  <input type="radio" name="status" value={s} defaultChecked={(initial.status ?? "OWNS") === s} />
                  <span>{STATUS_LABEL[s]}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="field" style={{ maxWidth: 180 }}>
            <label htmlFor="rating">Nota (opcional, 0–10)</label>
            <input className="input" id="rating" name="rating" type="number" min={0} max={10} step={0.5} defaultValue={initial.rating ?? ""} placeholder="—" />
          </div>

          <div className="field">
            <label htmlFor="synopsis">Sinopse</label>
            <textarea className="input" id="synopsis" name="synopsis" defaultValue={initial.synopsis ?? ""} placeholder="Do que se trata esta edição?" />
          </div>

          <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-2)", alignItems: "center" }}>
            <button type="submit" className="btn btn-primary">Salvar HQ</button>
            <Link href={cancelHref} className="btn btn-secondary">Cancelar</Link>
            {mode === "edit" && initial.userComicId && (
              <div style={{ marginLeft: "auto" }}>
                <DeleteComicButton userComicId={initial.userComicId} />
              </div>
            )}
          </div>
        </div>
      </form>

      <datalist id="series-options">
        {catalog.seriesTitles.map((s) => <option key={s} value={s} />)}
      </datalist>
      <datalist id="author-options">
        {catalog.authorNames.map((a) => <option key={a} value={a} />)}
      </datalist>
      <datalist id="publisher-options">
        {catalog.publisherNames.map((p) => <option key={p} value={p} />)}
      </datalist>
      <datalist id="tag-options">
        {catalog.tagNames.map((t) => <option key={t} value={t} />)}
      </datalist>
    </div>
  );
}
