import { z } from "zod";

// Normalized so "Test@Example.com" and "test@example.com " are treated as
// the same account both at registration and login — avoids spurious
// "email already in use" confusion and accidental duplicate accounts.
const normalizedEmail = z.preprocess(
  (value) => (typeof value === "string" ? value.trim().toLowerCase() : value),
  z.email("Informe um email válido"),
);

// Lowercased for the same reason as email — "Renata" and "renata" would
// otherwise be treated as different (available) usernames right up until
// the unique constraint rejects one of them.
export const usernameSchema = z.preprocess(
  (value) => (typeof value === "string" ? value.trim().toLowerCase() : value),
  z
    .string()
    .min(3, "O nome de usuário precisa ter ao menos 3 caracteres")
    .max(24, "O nome de usuário pode ter no máximo 24 caracteres")
    .regex(
      /^[a-z][a-z0-9_-]*$/,
      "Use apenas letras minúsculas, números, _ ou -, começando com uma letra",
    ),
);

export const loginSchema = z.object({
  email: normalizedEmail,
  password: z.string().min(1, "Informe a senha"),
});

export const registerSchema = z.object({
  username: usernameSchema,
  email: normalizedEmail,
  password: z.string().min(8, "A senha precisa ter ao menos 8 caracteres"),
});
