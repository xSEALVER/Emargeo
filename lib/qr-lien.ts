// Lecture du QR code scanné par l'étudiant (EF-20, EF-29). Règle pure, utilisable dans le navigateur.
// Le QR code contient https://<hôte>/etudiant/seances/<sessionId>/code?token=<token> (contrat, section 3).
// On n'accepte que cette forme, sur le même site : jamais d'adresse inconnue ouverte depuis un QR code.

const CHEMIN = /^\/etudiant\/seances\/([A-Za-z0-9_-]{1,200})\/code$/;
const JETON = /^[A-Za-z0-9_-]{1,100}$/;

/**
 * Chemin interne vers la page du code, ou null si le texte scanné n'est pas un QR code
 * d'Emargeo pour ce site (`origine` : par exemple window.location.origin).
 */
export function cheminDepuisQr(texte: string, origine: string): string | null {
  let url: URL;
  try {
    url = new URL(texte.trim());
  } catch {
    return null;
  }
  if (url.origin !== new URL(origine).origin) return null;

  const chemin = CHEMIN.exec(url.pathname);
  const token = url.searchParams.get("token");
  if (!chemin || !token || !JETON.test(token)) return null;

  return `/etudiant/seances/${chemin[1]}/code?token=${token}`;
}
