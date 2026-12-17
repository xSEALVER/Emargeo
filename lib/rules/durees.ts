// Durées des règles métier, écrites une seule fois ici (voir lib/rules/index.md).

/** Le code à 6 chiffres change toutes les 35 s (EF-12). */
export const CODE_PERIODE_MS = 35_000;

/** Le code précédent reste accepté 10 s après son changement (EF-12). */
export const CODE_TOLERANCE_MS = 10_000;

/** On peut signer jusqu'à 15 minutes après le début de la séance (EF-55). */
export const FENETRE_SIGNATURE_MS = 15 * 60_000;

/** Après un code accepté, l'étudiant a 3 minutes pour signer (EF-24). */
export const DELAI_SIGNATURE_MS = 3 * 60_000;

/** Au plus 5 essais de code par minute (EF-23). */
export const ESSAIS_MAX = 5;
export const FENETRE_ESSAIS_MS = 60_000;

/** Après 5 mots de passe faux d'affilée, le compte est bloqué jusqu'au déblocage par un admin (proposé). */
export const CONNEXION_ESSAIS_MAX = 5;

/** Taille maximale de l'image de signature, en caractères de data URL (EQ-11, contrat section 5). */
export const SIGNATURE_TAILLE_MAX = 200 * 1024;
