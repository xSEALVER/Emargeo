// Durées des règles métier, écrites une seule fois ici (voir lib/rules/index.md).

/** Le code à 6 chiffres change toutes les 35 s (EF-12). */
export const CODE_PERIODE_MS = 35_000;

/** Le code précédent reste accepté 10 s après son changement (EF-12). */
export const CODE_TOLERANCE_MS = 10_000;

/** On peut signer jusqu'à 15 minutes après le début de la séance (EF-55). */
export const FENETRE_SIGNATURE_MS = 15 * 60_000;
