"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { signOutAction } from "@/lib/actions/auth";

export function AccountMenu() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onClickOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("click", onClickOutside);
    return () => document.removeEventListener("click", onClickOutside);
  }, [open]);

  return (
    <div className="account-menu" ref={rootRef}>
      <button
        type="button"
        className="btn btn-ghost"
        style={{ fontSize: 14 }}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        Conta ▾
      </button>
      {open && (
        <div className="account-menu-panel" role="menu">
          <Link href="/perfil" role="menuitem" onClick={() => setOpen(false)}>
            Perfil
          </Link>
          <form action={signOutAction} role="none">
            <button type="submit" role="menuitem">Sair</button>
          </form>
        </div>
      )}
    </div>
  );
}
