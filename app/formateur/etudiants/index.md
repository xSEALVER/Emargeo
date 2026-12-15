# app/formateur/etudiants/

**Responsable :** Kandyss. **Exigences :** EF-32, EF-40, EF-41, EF-48, EF-50 (optionnel).

## Fichiers prévus
- `page.tsx` : étudiants de l'école.
- `nouveau/page.tsx` : formulaire nom, prénom, e-mail.
- `actions.ts` : création du compte.

## Règles
- L'étudiant est rattaché automatiquement à l'école du formateur.
- Le mot de passe temporaire est affiché une seule fois après la création du compte. (il n'est ni stocké dans la bdd, ni dans le lien URL).
- L'import CSV (EF-50) vient en dernier, si assez de tempts pour la v.2
