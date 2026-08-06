"use client";

import { useRef } from "react";
import type { ReactNode } from "react";

/**
 * Wraps a plain GET <form> and submits it automatically whenever any
 * select/radio inside it changes, so filters apply live instead of
 * requiring an explicit "Aplicar" click. Still a real form submission
 * (full navigation with query params), so it works without JS too.
 */
export function AutoSubmitForm({
  action,
  children,
}: {
  action: string;
  children: ReactNode;
}) {
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action={action}
      method="GET"
      onChange={() => formRef.current?.requestSubmit()}
      style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--space-3)", marginTop: "var(--space-6)" }}
    >
      {children}
    </form>
  );
}
