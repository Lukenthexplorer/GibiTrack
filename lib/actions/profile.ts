"use server";

import { redirect } from "next/navigation";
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

export async function updateProfileAction(formData: FormData) {
  const userId = await requireUserId();
  const parsed = updateProfileSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    redirect("/perfil?error=invalid_name");
  }

  await prisma.user.update({ where: { id: userId }, data: { name: parsed.data.name } });
  revalidatePath("/perfil");
  redirect("/perfil?saved=name");
}

export async function updatePasswordAction(formData: FormData) {
  const userId = await requireUserId();
  const parsed = updatePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    redirect("/perfil?error=invalid_password");
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.passwordHash) redirect("/perfil?error=invalid_password");

  const matches = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
  if (!matches) redirect("/perfil?error=wrong_current_password");

  const passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
  redirect("/perfil?saved=password");
}
