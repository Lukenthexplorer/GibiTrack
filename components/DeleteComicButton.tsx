"use client";

import { useState } from "react";
import { deleteComicAction } from "@/lib/actions/comics";

export function DeleteComicButton({ userComicId }: { userComicId: string }) {
  const [open, setOpen] = useState(false);
  const boundDelete = deleteComicAction.bind(null, userComicId);

  return (
    <>
      <button
        type="button"
        className="btn btn-ghost"
        style={{ color: "var(--color-accent-2-700)" }}
        onClick={() => setOpen(true)}
      >
        Excluir HQ
      </button>

      {open && (
        <div className="dialog-backdrop" onClick={() => setOpen(false)}>
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <p className="dialog-title">Remover esta HQ?</p>
            <p className="dialog-body">
              Isso remove o item da sua coleção, incluindo status, nota e histórico de leitura.
              Essa ação não pode ser desfeita.
            </p>
            <div className="dialog-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>
                Cancelar
              </button>
              <form action={boundDelete}>
                <button type="submit" className="btn btn-primary" style={{ background: "var(--color-accent-2)" }}>
                  Excluir
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
