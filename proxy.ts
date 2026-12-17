import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";

// Première barrière (EF-02). Elle vérifie seulement qu'on est connecté :
// chaque page, action et route contrôle aussi le rôle avec lib/auth/access.ts.
export const proxy = auth((request) => {
  const { pathname, search } = request.nextUrl;
  if (request.auth || pathname === "/connexion") return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      { erreur: "NON_CONNECTE", message: "Connecte-toi pour continuer." },
      { status: 401 },
    );
  }
  const url = new URL("/connexion", request.nextUrl);
  if (pathname !== "/") url.searchParams.set("retour", pathname + search);
  return NextResponse.redirect(url);
});

export const config = {
  matcher: ["/((?!api/auth/|_next/static|_next/image|favicon.ico).*)"],
};
