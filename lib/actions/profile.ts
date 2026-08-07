"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { updatePasswordSchema, updateProfileSchema } from "@/lib/validators/profile";

async function requireUserId() {
  const session = await auth();
  if (!session?.user) throw new Error("Não autenticado.");
  return session.user.id;
}

export type ProfileFormState = { error?: string; success?: string } | null;

export async function updateProfileAction(
  _prevState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const userId = await requireUserId();
  const parsed = updateProfileSchema.safeParse({ username: formData.get("username") });
  if (!parsed.success) {
    return { error: "Nome de usuário inválido (3-24 caracteres, letras minúsculas/números/_/-, começando com uma letra)." };
  }

  const existing = await prisma.user.findUnique({ where: { username: parsed.data.username } });
  if (existing && existing.id !== userId) {
    return { error: "Esse nome de usuário já está em uso." };
  }

  await prisma.user.update({ where: { id: userId }, data: { username: parsed.data.username } });
  revalidatePath("/perfil");
  return { success: "Nome de usuário atualizado." };
}

export async function updatePasswordAction(
  _prevState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const userId = await requireUserId();
  const parsed = updatePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { error: "Confira os campos de senha (mínimo 8 caracteres, e as duas precisam ser iguais)." };
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.passwordHash) return { error: "Não foi possível verificar a senha atual." };

  const matches = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
  if (!matches) return { error: "Senha atual incorreta." };

  const passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
  return { success: "Senha atualizada." };
}
