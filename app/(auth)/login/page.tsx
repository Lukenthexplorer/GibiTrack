import Link from "next/link";
import { loginAction } from "@/lib/actions/auth";

export default async function LoginPage(props: PageProps<"/login">) {
  const searchParams = await props.searchParams;
  const hasError = searchParams?.error === "invalid";

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <nav className="nav">
        <span className="nav-brand">GibiTrack</span>
      </nav>
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "var(--space-6) clamp(20px,5vw,64px)",
        }}
      >
        <div style={{ width: "100%", maxWidth: 360 }}>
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
            Bem-vindo de volta
          </span>
          <h1 style={{ fontSize: "clamp(28px,3vw,36px)", marginBottom: "var(--space-4)" }}>
            Entrar no GibiTrack
          </h1>

          {hasError && (
            <p style={{ fontSize: 13, color: "var(--color-accent-2-700)", marginBottom: "var(--space-3)" }}>
              Email ou senha incorretos.
            </p>
          )}

          <form action={loginAction} style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input className="input" id="email" name="email" type="email" required placeholder="voce@email.com" />
            </div>
            <div className="field">
              <label htmlFor="password">Senha</label>
              <input className="input" id="password" name="password" type="password" required />
            </div>
            <button type="submit" className="btn btn-primary btn-block">Entrar</button>
          </form>

          <p style={{ marginTop: "var(--space-4)", fontSize: 14 }}>
            Ainda não tem conta? <Link href="/registro">Criar conta</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
