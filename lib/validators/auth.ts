import { z } from "zod";

// Normalized so "Test@Example.com" and "test@example.com " are treated as
// the same account both at registration and login — avoids spurious
// "email already in use" confusion and accidental duplicate accounts.
const normalizedEmail = z.preprocess(
  (value) => (typeof value === "string" ? value.trim().toLowerCase() : value),
  z.email("Informe um email válido"),
);

export const loginSchema = z.object({
  email: normalizedEmail,
  password: z.string().min(1, "Informe a senha"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Informe seu nome"),
  email: normalizedEmail,
  password: z.string().min(8, "A senha precisa ter ao menos 8 caracteres"),
});
