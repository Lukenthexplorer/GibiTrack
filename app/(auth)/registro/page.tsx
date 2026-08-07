"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { registerAction, type AuthFormState } from "@/lib/actions/auth";

const initialState: AuthFormState = null;

export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState(registerAction, initialState);
  // Controlled so username/email survive React's automatic form reset after
  // the action resolves (password is left uncontrolled — fine to clear).
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");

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

          {state?.error && (
            <p style={{ fontSize: 13, color: "var(--color-accent-2-700)", marginBottom: "var(--space-3)" }}>
              {state.error}
            </p>
          )}

          <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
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
                placeholder="seu_usuario"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                className="input"
                id="email"
                name="email"
                type="email"
                required
                placeholder="voce@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="password">Senha</label>
              <input className="input" id="password" name="password" type="password" required minLength={8} />
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={isPending}>
              {isPending ? "Criando…" : "Criar conta"}
            </button>
          </form>

          <p style={{ marginTop: "var(--space-4)", fontSize: 14 }}>
            Já tem conta? <Link href="/login">Entrar</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
