import Link from "next/link";
import { signOutAction } from "@/lib/actions/auth";

export function Nav({ search }: { search?: string }) {
  return (
    <nav className="nav">
      <Link href="/" className="nav-brand" style={{ textDecoration: "none", color: "inherit" }}>
        GibiTrack
      </Link>
      <form action="/" method="GET" style={{ maxWidth: 320, width: "100%" }}>
        <input
          className="input"
          type="search"
          name="q"
          defaultValue={search}
          placeholder="Buscar por título ou série…"
        />
      </form>
      <Link href="/hq/novo" className="btn btn-primary" style={{ marginLeft: "auto" }}>
        + Adicionar HQ
      </Link>
      <Link href="/perfil" className="btn btn-ghost" style={{ fontSize: 14 }}>
        Perfil
      </Link>
      <form action={signOutAction}>
        <button type="submit" className="btn btn-ghost" style={{ fontSize: 14 }}>
          Sair
        </button>
      </form>
    </nav>
  );
}
