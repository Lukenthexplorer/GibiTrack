import Link from "next/link";
import { AccountMenu } from "@/components/AccountMenu";

export function Nav({ search }: { search?: string }) {
  return (
    <nav className="nav">
      <Link href="/" className="nav-brand" style={{ textDecoration: "none", color: "inherit" }}>
        GibiTrack
      </Link>
      <form action="/" method="GET" className="nav-search">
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
      <AccountMenu />
    </nav>
  );
}
