import { z } from "zod";
import { usernameSchema } from "@/lib/validators/auth";

export const updateProfileSchema = z.object({
  username: usernameSchema,
});

export const updatePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Informe a senha atual"),
    newPassword: z.string().min(8, "A nova senha precisa ter ao menos 8 caracteres"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "As senhas não coincidem",
    path: ["confirmPassword"],
  });
