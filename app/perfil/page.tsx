import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { Nav } from "@/components/Nav";
import { prisma } from "@/lib/prisma";
import { updatePasswordAction, updateProfileAction } from "@/lib/actions/profile";

const SAVED_MESSAGES: Record<string, string> = {
  username: "Nome de usuário atualizado.",
  password: "Senha atualizada.",
};

const ERROR_MESSAGES: Record<string, string> = {
  invalid_username:
    "Nome de usuário inválido (3-24 caracteres, letras minúsculas/números/_/-, começando com uma letra).",
  username_in_use: "Esse nome de usuário já está em uso.",
  invalid_password: "Confira os campos de senha (mínimo 8 caracteres, e as duas precisam ser iguais).",
  wrong_current_password: "Senha atual incorreta.",
};

export default async function ProfilePage(props: PageProps<"/perfil">) {
  const session = await auth();
  const searchParams = await props.searchParams;

  const user = await prisma.user.findUnique({ where: { id: session!.user.id } });
  if (!user) notFound();

  const saved = typeof searchParams?.saved === "string" ? SAVED_MESSAGES[searchParams.saved] : undefined;
  const error = typeof searchParams?.error === "string" ? ERROR_MESSAGES[searchParams.error] : undefined;

  return (
    <div>
      <Nav />
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "var(--space-6) clamp(20px,5vw,64px) var(--space-8)" }}>
        <span
          style={{
            display: "block", fontSize: 13, letterSpacing: "0.08em", textTransform: "uppercase",
            color: "color-mix(in srgb, var(--color-text) 70%, transparent)", marginBottom: 8,
          }}
        >
          Sua conta
        </span>
        <h1 style={{ fontSize: "clamp(28px,3vw,36px)", marginBottom: "var(--space-6)" }}>Perfil</h1>

        {saved && (
          <p style={{ fontSize: 13, color: "var(--color-accent-700)", marginBottom: "var(--space-4)" }}>{saved}</p>
        )}
        {error && (
          <p style={{ fontSize: 13, color: "var(--color-accent-2-700)", marginBottom: "var(--space-4)" }}>{error}</p>
        )}

        <form action={updateProfileAction} style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", marginBottom: "var(--space-8)" }}>
          <div className="field">
            <label htmlFor="username">Nome de usuário</label>
            <input
              className="input"
              id="username"
              name="username"
              defaultValue={user.username}
              required
              minLength={3}
              maxLength={24}
              pattern="[A-Za-z][A-Za-z0-9_-]*"
            />
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input className="input" id="email" value={user.email} disabled />
          </div>
          <button type="submit" className="btn btn-primary" style={{ alignSelf: "flex-start" }}>Salvar nome de usuário</button>
        </form>

        <h5 style={{ marginBottom: "var(--space-3)" }}>Trocar senha</h5>
        <form action={updatePasswordAction} style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
          <div className="field">
            <label htmlFor="currentPassword">Senha atual</label>
            <input className="input" id="currentPassword" name="currentPassword" type="password" required />
          </div>
          <div className="field">
            <label htmlFor="newPassword">Nova senha</label>
            <input className="input" id="newPassword" name="newPassword" type="password" minLength={8} required />
          </div>
          <div className="field">
            <label htmlFor="confirmPassword">Confirmar nova senha</label>
            <input className="input" id="confirmPassword" name="confirmPassword" type="password" minLength={8} required />
          </div>
          <button type="submit" className="btn btn-secondary" style={{ alignSelf: "flex-start" }}>Trocar senha</button>
        </form>
      </div>
    </div>
  );
}
