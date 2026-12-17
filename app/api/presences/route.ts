// POST /api/presences : l'étudiant envoie sa signature, ou réutilise la dernière (EF-24 à EF-27, EF-67).
// Contrat, section 5.
import { requireApiRole } from "@/lib/auth/access";
import { SIGNATURE_TAILLE_MAX } from "@/lib/rules/durees";
import { erreurEtudiant, reponseErreur } from "@/lib/services/erreurs";
import { signer } from "@/lib/services/signature";
import { lireCorps, texte } from "./lire-corps";

// L'image plus le reste du JSON.
const TAILLE_MAX = SIGNATURE_TAILLE_MAX + 4 * 1024;

export async function POST(req: Request) {
  const { user, response } = await requireApiRole("ETUDIANT");
  if (!user) return response;

  try {
    const corps = await lireCorps(req, TAILLE_MAX);
    const sessionId = texte(corps.sessionId);
    const signature = texte(corps.signature);
    const reutiliser = corps.reutiliser === true;
    // Exactement l'un des deux : `signature` ou `reutiliser`.
    if (!sessionId || (signature !== null) === reutiliser) throw erreurEtudiant("CHAMP_MANQUANT");

    const base = { sessionId, studentId: user.id, now: new Date() };
    const resultat = reutiliser ? await signer({ ...base, reutiliser: true }) : await signer({ ...base, signature: signature! });
    return Response.json(
      { signedAt: resultat.signedAt.toISOString(), reutilisee: resultat.reutilisee },
      { status: 201 },
    );
  } catch (e) {
    return reponseErreur(e);
  }
}
