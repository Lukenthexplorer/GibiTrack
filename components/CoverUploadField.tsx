"use client";

import { useRef, useState } from "react";

interface CoverUploadFieldProps {
  initialUrl?: string | null;
  initialSource?: "UPLOAD" | "EXTERNAL_URL" | "EXTERNAL_API" | null;
  placeholder?: string;
}

export function CoverUploadField({
  initialUrl,
  initialSource,
  placeholder = "Arraste a capa aqui",
}: CoverUploadFieldProps) {
  const startsInUrlMode = initialSource === "EXTERNAL_URL" || initialSource === "EXTERNAL_API";
  const [previewUrl, setPreviewUrl] = useState(initialUrl ?? "");
  const [source, setSource] = useState<"UPLOAD" | "EXTERNAL_URL">(startsInUrlMode ? "EXTERNAL_URL" : "UPLOAD");
  const [mode, setMode] = useState<"upload" | "url">(startsInUrlMode ? "url" : "upload");
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function uploadFile(file: File) {
    setError(null);
    setIsUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/upload/cover", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Falha ao enviar imagem.");
      setPreviewUrl(data.url);
      setSource("UPLOAD");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao enviar imagem.");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
      <input type="hidden" name="coverImageUrl" value={previewUrl} readOnly />
      <input type="hidden" name="coverSource" value={source} readOnly />

      {mode === "upload" ? (
        <div
          className={`dropzone${isDragging ? " is-dragging" : ""}`}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) void uploadFile(file);
          }}
          role="button"
          tabIndex={0}
        >
          {previewUrl && <img src={previewUrl} alt="Capa selecionada" />}
          {!previewUrl && (
            <span className="dropzone-hint">{isUploading ? "Enviando…" : placeholder}</span>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            style={{ display: "none" }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void uploadFile(file);
            }}
          />
        </div>
      ) : (
        <div className="field">
          <label htmlFor="cover-url-input">URL da capa</label>
          <input
            id="cover-url-input"
            className="input"
            type="url"
            placeholder="https://…"
            value={source === "EXTERNAL_URL" ? previewUrl : ""}
            onChange={(e) => {
              setPreviewUrl(e.target.value);
              setSource("EXTERNAL_URL");
            }}
          />
        </div>
      )}

      {error && (
        <p style={{ fontSize: 12, color: "var(--color-accent-2-700)", margin: 0 }}>{error}</p>
      )}

      <button
        type="button"
        className="btn btn-ghost"
        style={{ alignSelf: "flex-start", fontSize: 12 }}
        onClick={() => setMode((m) => (m === "upload" ? "url" : "upload"))}
      >
        {mode === "upload" ? "Usar uma URL de imagem" : "Enviar um arquivo"}
      </button>
    </div>
  );
}
