import { prisma } from "@/lib/prisma";

// DB-backed instead of in-memory: serverless functions don't share memory
// between invocations, so an in-process counter would reset on every cold
// start and never actually limit anything.
const MAX_ATTEMPTS = 10;
const WINDOW_MINUTES = 15;

export async function isLoginLocked(email: string): Promise<boolean> {
  const since = new Date(Date.now() - WINDOW_MINUTES * 60 * 1000);
  const count = await prisma.loginAttempt.count({
    where: { email, createdAt: { gte: since } },
  });
  return count >= MAX_ATTEMPTS;
}

export async function recordFailedLogin(email: string): Promise<void> {
  await prisma.loginAttempt.create({ data: { email } });
}
