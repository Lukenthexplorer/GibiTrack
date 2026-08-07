import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { Nav } from "@/components/Nav";
import { prisma } from "@/lib/prisma";
import { PasswordForm, UsernameForm } from "@/components/ProfileForms";

export default async function ProfilePage() {
  const session = await auth();

  const user = await prisma.user.findUnique({ where: { id: session!.user.id } });
  if (!user) notFound();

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

        <UsernameForm initialUsername={user.username} />

        <div className="field" style={{ marginBottom: "var(--space-8)" }}>
          <label htmlFor="email">Email</label>
          <input className="input" id="email" value={user.email} disabled />
        </div>

        <PasswordForm />
      </div>
    </div>
  );
}
