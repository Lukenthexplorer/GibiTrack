import Link from "next/link";
import { registerAction } from "@/lib/actions/auth";

const ERROR_MESSAGES: Record<string, string> = {
  invalid:
    "Confira os campos: nome de usuário (3-24 caracteres, letras minúsculas/números/_/-), email válido e senha com ao menos 8 caracteres.",
  email_in_use: "Já existe uma conta com esse email.",
  username_in_use: "Esse nome de usuário já está em uso.",
};

export default async function RegisterPage(props: PageProps<"/registro">) {
  const searchParams = await props.searchParams;
  const errorParam = typeof searchParams?.error === "string" ? searchParams.error : undefined;
  const errorMessage = errorParam ? ERROR_MESSAGES[errorParam] : undefined;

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
            Comece seu acervo
          </span>
          <h1 style={{ fontSize: "clamp(28px,3vw,36px)", marginBottom: "var(--space-4)" }}>
            Criar conta
          </h1>

          {errorMessage && (
            <p style={{ fontSize: 13, color: "var(--color-accent-2-700)", marginBottom: "var(--space-3)" }}>
              {errorMessage}
            </p>
          )}

          <form action={registerAction} style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
            <div className="field">
              <label htmlFor="username">Nome de usuário</label>
              <input
                className="input"
                id="username"
                name="username"
                type="text"
                required
                minLength={3}
                maxLength={24}
                pattern="[A-Za-z][A-Za-z0-9_-]*"
                placeholder="seu_usuario"
              />
            </div>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input className="input" id="email" name="email" type="email" required placeholder="voce@email.com" />
            </div>
            <div className="field">
              <label htmlFor="password">Senha</label>
              <input className="input" id="password" name="password" type="password" required minLength={8} />
            </div>
            <button type="submit" className="btn btn-primary btn-block">Criar conta</button>
          </form>

          <p style={{ marginTop: "var(--space-4)", fontSize: 14 }}>
            Já tem conta? <Link href="/login">Entrar</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
