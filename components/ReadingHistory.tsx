"use client";

import { useState } from "react";
import { addReadingEntryAction, deleteReadingEntryAction } from "@/lib/actions/comics";

export interface ReadingEntryView {
  id: string;
  readAt: string; // ISO date
}

export function ReadingHistory({
  userComicId,
  entries,
}: {
  userComicId: string;
  entries: ReadingEntryView[];
}) {
  const [isAdding, setIsAdding] = useState(false);
  const addAction = addReadingEntryAction.bind(null, userComicId);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div style={{ marginTop: "var(--space-6)" }}>
      <h6>Histórico de leitura</h6>

      {entries.length > 0 && (
        <ul style={{ margin: "8px 0", paddingLeft: 0, listStyle: "none", fontSize: 14 }}>
          {entries.map((entry) => {
            const boundDelete = deleteReadingEntryAction.bind(null, entry.id);
            return (
              <li key={entry.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "3px 0" }}>
                <span>{new Date(entry.readAt).toLocaleDateString("pt-BR")}</span>
                <form action={boundDelete}>
                  <button
                    type="submit"
                    className="btn btn-ghost"
                    style={{ fontSize: 11, padding: "0 4px", color: "color-mix(in srgb, var(--color-text) 55%, transparent)" }}
                    aria-label="Remover esta data de leitura"
                  >
                    remover
                  </button>
                </form>
              </li>
            );
          })}
        </ul>
      )}

      {isAdding ? (
        <form
          action={async (formData) => {
            await addAction(formData);
            setIsAdding(false);
          }}
          style={{ display: "flex", alignItems: "flex-end", gap: 8, marginTop: 8 }}
        >
          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="readAt">Data da leitura</label>
            <input className="input" id="readAt" name="readAt" type="date" defaultValue={today} max={today} />
          </div>
          <button type="submit" className="btn btn-secondary">Salvar</button>
          <button type="button" className="btn btn-ghost" onClick={() => setIsAdding(false)}>Cancelar</button>
        </form>
      ) : (
        <button type="button" className="btn btn-ghost" style={{ paddingLeft: 0, fontSize: 13 }} onClick={() => setIsAdding(true)}>
          + Adicionar releitura
        </button>
      )}
    </div>
  );
}
