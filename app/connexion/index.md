# app/connexion/

**Responsable :** Eric. **Exigences :** EF-02, EF-40, EF-41, EF-49.

## Fichiers prévus
- `page.tsx` : formulaire identifiant `prenom.nom` et mot de passe.

## Règles
- On ne se connecte pas avec l'e-mail (décision 6).
- Aucun lien d'inscription libre (EF-49).
- Même message d'erreur pour un identifiant inconnu et un mauvais mot de passe.
- Après connexion, revenir à la page demandée : utile si l'étudiant arrive depuis un QR code.
