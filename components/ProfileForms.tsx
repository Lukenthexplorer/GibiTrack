"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { updatePasswordAction, updateProfileAction, type ProfileFormState } from "@/lib/actions/profile";

const initialState: ProfileFormState = null;

function FormMessage({ state }: { state: ProfileFormState }) {
  if (!state) return null;
  const isError = Boolean(state.error);
  return (
    <p
      style={{
        fontSize: 13,
        color: isError ? "var(--color-accent-2-700)" : "var(--color-accent-700)",
        marginBottom: "var(--space-3)",
      }}
    >
      {state.error ?? state.success}
    </p>
  );
}

export function UsernameForm({ initialUsername }: { initialUsername: string }) {
  const [state, formAction, isPending] = useActionState(updateProfileAction, initialState);
  // Controlled so a rejected username (already taken, invalid) survives
  // React's automatic form reset instead of snapping back to the old value.
  const [username, setUsername] = useState(initialUsername);

  return (
    <div style={{ marginBottom: "var(--space-8)" }}>
      <FormMessage state={state} />
      <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
        <div className="field">
          <label htmlFor="username">Nome de usuário</label>
          <input
            className="input"
            id="username"
            name="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            minLength={3}
            maxLength={24}
          />
        </div>
        <button type="submit" className="btn btn-primary" style={{ alignSelf: "flex-start" }} disabled={isPending}>
          {isPending ? "Salvando…" : "Salvar nome de usuário"}
        </button>
      </form>
    </div>
  );
}

export function PasswordForm() {
  const [state, formAction, isPending] = useActionState(updatePasswordAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) formRef.current?.reset();
  }, [state]);

  return (
    <div>
      <h5 style={{ marginBottom: "var(--space-3)" }}>Trocar senha</h5>
      <FormMessage state={state} />
      <form ref={formRef} action={formAction} style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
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
        <button type="submit" className="btn btn-secondary" style={{ alignSelf: "flex-start" }} disabled={isPending}>
          {isPending ? "Salvando…" : "Trocar senha"}
        </button>
      </form>
    </div>
  );
}
