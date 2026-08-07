"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { CoverUploadField } from "@/components/CoverUploadField";
import { DeleteComicButton } from "@/components/DeleteComicButton";
import { upsertComicAction, type ComicFormState } from "@/lib/actions/comics";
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

const initialState: ComicFormState = null;

interface FieldValues {
  title: string;
  issue: string;
  series: string;
  volume: string;
  author: string;
  artist: string;
  publisher: string;
  year: string;
  pages: string;
  format: ComicFormat;
  tags: string;
  rating: string;
  synopsis: string;
}

function toFieldValues(initial: ComicFormInitialValues): FieldValues {
  return {
    title: initial.title ?? "",
    issue: initial.issue ?? "",
    series: initial.series ?? "",
    volume: initial.volume ?? "",
    author: initial.author ?? "",
    artist: initial.artist ?? "",
    publisher: initial.publisher ?? "",
    year: initial.year != null ? String(initial.year) : "",
    pages: initial.pages != null ? String(initial.pages) : "",
    format: initial.format ?? "OTHER",
    tags: initial.tags ?? "",
    rating: initial.rating != null ? String(initial.rating) : "",
    synopsis: initial.synopsis ?? "",
  };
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
  const [state, formAction, isPending] = useActionState(upsertComicAction, initialState);
  // Controlled, backed by local state: React resets uncontrolled fields once
  // a form action tied to this <form> resolves (mirroring native form-submit
  // semantics), which would otherwise wipe everything the user typed the
  // moment a validation error comes back.
  const [values, setValues] = useState<FieldValues>(() => toFieldValues(initial));
  const [status, setStatus] = useState<CollectionStatus>(initial.status ?? "OWNS");

  function onFieldChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
  }

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: "var(--space-6) clamp(20px,5vw,64px) var(--space-8)" }}>
      <Link href={cancelHref} className="btn btn-ghost" style={{ paddingLeft: 0, marginBottom: "var(--space-4)" }}>
        ← Cancelar
      </Link>
      <h1 style={{ margin: "0 0 var(--space-6)", fontSize: "clamp(26px,3vw,34px)" }}>
        {mode === "add" ? "Adicionar nova HQ" : "Editar HQ"}
      </h1>

      {state?.error && (
        <p style={{ fontSize: 13, color: "var(--color-accent-2-700)", marginBottom: "var(--space-4)" }}>
          {state.error}
        </p>
      )}

      <form action={formAction} className="form-media-layout">
        {initial.editionId && <input type="hidden" name="editionId" value={initial.editionId} />}
        {initial.userComicId && <input type="hidden" name="userComicId" value={initial.userComicId} />}

        <div>
          <CoverUploadField initialUrl={initial.coverImageUrl} initialSource={initial.coverSource} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
          <div className="grid-2fr-1fr">
            <div className="field">
              <label htmlFor="title">Título</label>
              <input className="input" id="title" name="title" value={values.title} onChange={onFieldChange} placeholder="Ex: O Espectro Urbano" required />
            </div>
            <div className="field">
              <label htmlFor="issue">Nº da edição</label>
              <input className="input" id="issue" name="issue" value={values.issue} onChange={onFieldChange} placeholder="1" />
            </div>
          </div>

          <div className="grid-2fr-1fr">
            <div className="field">
              <label htmlFor="series">Série</label>
              <input className="input" id="series" name="series" list="series-options" value={values.series} onChange={onFieldChange} placeholder="Ex: O Espectro Urbano" />
            </div>
            <div className="field">
              <label htmlFor="volume">Volume</label>
              <input className="input" id="volume" name="volume" value={values.volume} onChange={onFieldChange} placeholder="Vol. 1" />
            </div>
          </div>

          <div className="grid-1fr-1fr">
            <div className="field">
              <label htmlFor="author">Autor (roteiro)</label>
              <input className="input" id="author" name="author" list="author-options" value={values.author} onChange={onFieldChange} />
            </div>
            <div className="field">
              <label htmlFor="artist">Arte</label>
              <input className="input" id="artist" name="artist" list="author-options" value={values.artist} onChange={onFieldChange} />
            </div>
          </div>
          <p style={{ margin: "-8px 0 0", fontSize: 12, color: "color-mix(in srgb, var(--color-text) 55%, transparent)" }}>
            Autor e arte pertencem à série &ldquo;{values.series || values.title || "esta obra"}&rdquo; — mudar aqui atualiza
            todas as edições dessa série, não só esta.
          </p>

          <div className="grid-1fr-1fr-1fr">
            <div className="field">
              <label htmlFor="publisher">Editora</label>
              <input className="input" id="publisher" name="publisher" list="publisher-options" value={values.publisher} onChange={onFieldChange} />
            </div>
            <div className="field">
              <label htmlFor="year">Ano</label>
              <input className="input" id="year" name="year" type="number" value={values.year} onChange={onFieldChange} />
            </div>
            <div className="field">
              <label htmlFor="pages">Páginas</label>
              <input className="input" id="pages" name="pages" type="number" value={values.pages} onChange={onFieldChange} />
            </div>
          </div>

          <div className="grid-1fr-2fr">
            <div className="field">
              <label htmlFor="format">Formato</label>
              <select className="input" id="format" name="format" value={values.format} onChange={onFieldChange}>
                {COMIC_FORMATS.map((f) => (
                  <option key={f} value={f}>{FORMAT_LABEL[f]}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="tags">Tags (separadas por vírgula)</label>
              <input className="input" id="tags" name="tags" list="tag-options" value={values.tags} onChange={onFieldChange} placeholder="Super-herói, Independente" />
            </div>
          </div>

          <div className="field">
            <label>Status</label>
            <div className="seg">
              {COLLECTION_STATUSES.map((s) => (
                <label key={s} className="seg-opt">
                  <input type="radio" name="status" value={s} checked={status === s} onChange={() => setStatus(s)} />
                  <span>{STATUS_LABEL[s]}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="field" style={{ maxWidth: 180 }}>
            <label htmlFor="rating">Nota (opcional, 0–10)</label>
            <input className="input" id="rating" name="rating" type="number" min={0} max={10} step={0.5} value={values.rating} onChange={onFieldChange} placeholder="—" />
          </div>

          <div className="field">
            <label htmlFor="synopsis">Sinopse</label>
            <textarea className="input" id="synopsis" name="synopsis" value={values.synopsis} onChange={onFieldChange} placeholder="Do que se trata esta edição?" />
          </div>

          <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-2)", alignItems: "center" }}>
            <button type="submit" className="btn btn-primary" disabled={isPending}>
              {isPending ? "Salvando…" : "Salvar HQ"}
            </button>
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
