"use client";

export default function HomeError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div>
      <nav className="nav">
        <span className="nav-brand">GibiTrack</span>
      </nav>
      <div style={{ maxWidth: 440, margin: "calc(var(--space-8) * 1.5) auto 0", textAlign: "center", padding: "0 var(--space-4)" }}>
        <h3>Não foi possível carregar sua coleção</h3>
        <p style={{ fontSize: 14, color: "color-mix(in srgb, var(--color-text) 70%, transparent)" }}>
          Algo deu errado ao buscar seus dados. Verifique sua conexão e tente novamente.
        </p>
        <button type="button" className="btn btn-primary" onClick={() => reset()}>
          Tentar novamente
        </button>
      </div>
    </div>
  );
}
