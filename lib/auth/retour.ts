/**
 * Adresse où revenir après la connexion. N'accepte qu'un chemin interne :
 * sinon, un lien piégé pourrait envoyer l'utilisateur vers un autre site.
 */
export function safeReturnPath(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/")) return "/";
  const base = "http://interne.invalid";
  try {
    const url = new URL(value, base);
    const path = url.pathname + url.search;
    return url.origin === base && !path.startsWith("//") ? path : "/";
  } catch {
    return "/";
  }
}
