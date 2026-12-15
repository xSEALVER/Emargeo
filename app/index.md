# app/

Pages et routes API. Chaque rôle a son dossier, ce qui rend le contrôle d'accès simple à relire.

| Dossier | URL | Accès |
|---|---|---|
| [connexion/](connexion/index.md) | `/connexion` | public |
| [mot-de-passe/](mot-de-passe/index.md) | `/mot-de-passe` | tout utilisateur connecté |
| [admin/](admin/index.md) | `/admin` | SUPER_ADMIN |
| [formateur/](formateur/index.md) | `/formateur` | FORMATEUR |
| [etudiant/](etudiant/index.md) | `/etudiant` | ETUDIANT |
| [api/](api/index.md) | `/api` | selon la route |

Ces URL sont proposées, sauf `/api/presences` et `/api/presences/code`, fixées par EXIGENCES.md.

## Fichiers prévus
- `layout.tsx`, `globals.css` : structure commune et Tailwind.
- `page.tsx` : redirige vers l'espace du rôle, ou vers `/connexion`.

## Règles
- Le `layout.tsx` d'un espace ne suffit pas à le protéger : chaque page, Server Action et route vérifie elle-même le rôle (EF-02, EF-03).
- Aucune requête Prisma ici : passer par `lib/services/`.
- Les heures sont affichées en Europe/Paris (EQ-10).
