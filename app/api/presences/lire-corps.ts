// Lecture du corps JSON des routes de présence, avec une taille maximale (EQ-11).
import { erreurEtudiant } from "@/lib/services/erreurs";

/** L'objet JSON reçu. Lève CHAMP_MANQUANT s'il est illisible, ou SIGNATURE_TROP_LOURDE s'il est trop gros. */
export async function lireCorps(req: Request, tailleMax: number): Promise<Record<string, unknown>> {
  const annoncee = Number(req.headers.get("content-length"));
  if (annoncee > tailleMax) throw erreurEtudiant("SIGNATURE_TROP_LOURDE");

  const texte = await req.text();
  if (texte.length > tailleMax) throw erreurEtudiant("SIGNATURE_TROP_LOURDE");

  let corps: unknown;
  try {
    corps = JSON.parse(texte);
  } catch {
    throw erreurEtudiant("CHAMP_MANQUANT");
  }
  if (typeof corps !== "object" || corps === null || Array.isArray(corps)) throw erreurEtudiant("CHAMP_MANQUANT");
  return corps as Record<string, unknown>;
}

/** Texte non vide, sinon null. */
export function texte(v: unknown): string | null {
  return typeof v === "string" && v.length > 0 ? v : null;
}
