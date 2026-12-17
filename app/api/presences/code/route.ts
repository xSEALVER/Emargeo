// POST /api/presences/code : l'étudiant saisit le code à 6 chiffres (EF-21 à EF-24). Contrat, section 5.
import { requireApiRole } from "@/lib/auth/access";
import { erreurEtudiant, reponseErreur } from "@/lib/services/erreurs";
import { essayerCode } from "@/lib/services/signature";
import { lireCorps, texte } from "../lire-corps";

const TAILLE_MAX = 4 * 1024;

export async function POST(req: Request) {
  const { user, response } = await requireApiRole("ETUDIANT");
  if (!user) return response;

  try {
    const corps = await lireCorps(req, TAILLE_MAX);
    const sessionId = texte(corps.sessionId);
    const token = texte(corps.token);
    const code = texte(corps.code);
    if (!sessionId || !token || !code) throw erreurEtudiant("CHAMP_MANQUANT");

    const { signerAvant } = await essayerCode({ sessionId, studentId: user.id, token, code, now: new Date() });
    return Response.json({ signerAvant: signerAvant.toISOString() });
  } catch (e) {
    return reponseErreur(e);
  }
}
