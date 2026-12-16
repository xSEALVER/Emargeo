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
