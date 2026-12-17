// Erreur métier attendue : code du contrat (section 7) et message clair pour l'écran.
export class ErreurMetier extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ErreurMetier";
  }
}

// Erreurs du parcours de l'étudiant : statut HTTP et message (contrat, section 7 ; EF-22, EF-29).
const ERREURS_ETUDIANT = {
  CHAMP_MANQUANT: [400, "Il manque une information. Recommence depuis le scan du QR code."],
  QR_INVALIDE: [400, "Ce QR code n'est pas celui de cette séance. Scanne le QR code affiché par ton formateur."],
  CODE_INVALIDE: [400, "Ce code n'est pas le bon. Vérifie au tableau, ou va voir ton formateur."],
  SIGNATURE_VIDE: [400, "Ta signature est vide. Dessine-la avant d'envoyer."],
  IMAGE_INVALIDE: [400, "Ta signature n'a pas pu être lue. Efface et recommence."],
  AUCUNE_SIGNATURE: [400, "Tu n'as pas encore de signature à réutiliser. Dessine-la."],
  NON_INSCRIT: [403, "Tu n'es pas inscrit dans la classe de cette séance."],
  APPEL_NON_FAIT: [403, "Attends que ton formateur te marque présent."],
  ELEVE_ABSENT: [403, "Ton formateur t'a marqué absent. Va le voir s'il s'agit d'une erreur."],
  PAS_COMMENCEE: [403, "La séance n'a pas encore commencé. Réessaie dans un instant."],
  SIGNATURES_FERMEES: [403, "Ton formateur a fermé les signatures de cette séance."],
  TROP_TARD: [403, "Les 15 minutes pour signer sont passées : tu es noté absent pour cette séance."],
  CODE_NON_VALIDE: [403, "Les 3 minutes pour signer sont passées. Scanne à nouveau le QR code et saisis le code."],
  SEANCE_INCONNUE: [404, "Cette séance n'existe pas."],
  DEJA_SIGNE: [409, "Tu as déjà signé pour cette séance."],
  SIGNATURE_TROP_LOURDE: [413, "Ta signature est trop lourde. Efface et dessine-la plus simplement."],
  TROP_D_ESSAIS: [429, "Trop d'essais. Attends une minute avant de réessayer."],
} as const satisfies Record<string, readonly [number, string]>;

export type CodeErreurEtudiant = keyof typeof ERREURS_ETUDIANT;

/** Erreur du parcours étudiant, avec le message prévu pour ce code. */
export function erreurEtudiant(code: CodeErreurEtudiant): ErreurMetier {
  return new ErreurMetier(code, ERREURS_ETUDIANT[code][1]);
}

/** Message prévu pour un code d'erreur du parcours étudiant. */
export function messageEtudiant(code: CodeErreurEtudiant): string {
  return ERREURS_ETUDIANT[code][1];
}

/** Réponse JSON d'une route pour une erreur, au format du contrat. */
export function reponseErreur(e: unknown): Response {
  if (e instanceof ErreurMetier) {
    const statut = e.code in ERREURS_ETUDIANT ? ERREURS_ETUDIANT[e.code as CodeErreurEtudiant][0] : 400;
    return Response.json({ erreur: e.code, message: e.message }, { status: statut });
  }
  console.error(e);
  return Response.json(
    { erreur: "ERREUR_SERVEUR", message: "Une erreur est survenue. Réessaie." },
    { status: 500 },
  );
}
