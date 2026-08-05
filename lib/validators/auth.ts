import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Informe um email válido"),
  password: z.string().min(1, "Informe a senha"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Informe seu nome"),
  email: z.email("Informe um email válido"),
  password: z.string().min(8, "A senha precisa ter ao menos 8 caracteres"),
});
