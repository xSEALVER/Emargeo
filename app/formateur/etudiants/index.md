# app/formateur/etudiants/

**Responsable :** Kandyss. **Exigences :** EF-32, EF-40, EF-41, EF-48, EF-50 (optionnel).

## Fichiers prévus
- `page.tsx` : étudiants de l'école.
- `nouveau/page.tsx` : formulaire nom, prénom, e-mail.
- `actions.ts` : création du compte.

## Règles
- L'étudiant est rattaché automatiquement à l'école du formateur.
- Le mot de passe temporaire est affiché une seule fois : ni journalisé, ni mis dans l'URL, ni stocké en clair.
- L'import CSV (EF-50) vient en dernier, si le temps le permet.
