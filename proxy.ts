import { NextResponse } from "next/server";
import { auth } from "@/auth";

// Next.js 16 renamed the "middleware" file convention to "proxy" (same
// mechanism). `auth()` only attaches `req.auth` — it does not redirect on
// its own — so unauthenticated requests to protected routes are redirected
// to /login here explicitly.
export const proxy = auth((req) => {
  if (!req.auth) {
    const loginUrl = new URL("/login", req.nextUrl);
    return NextResponse.redirect(loginUrl);
  }
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|login|registro).*)"],
};
