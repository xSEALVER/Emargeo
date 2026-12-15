# app/admin/etudiants/

**Responsable :** Eric. **Exigences :** EF-40, EF-41, EF-48, EF-49, EF-61.

## Fichiers prévus
- `page.tsx` : étudiants de toutes les écoles, filtre par école, formulaire de création. `actions.ts` : création du compte.

## Règles
- Le super admin n'a pas d'école : il doit en choisir une pour l'étudiant.
- Même service que pour le formateur (`lib/services/etudiants.ts`) : ne pas écrire la création une deuxième fois.
- Le mot de passe temporaire est affiché une seule fois : ni journalisé, ni mis dans l'URL, ni stocké en clair.
- L'inscription dans une classe reste faite par le formateur (EF-42).
