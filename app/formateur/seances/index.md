# app/formateur/seances/

**Responsable :** Kandyss. **Exigences :** EF-10, EF-44.

| Élément | Rôle |
|---|---|
| `page.tsx` | Liste des séances du formateur |
| `nouvelle/page.tsx` | Création : titre, matière, classe, début, fin |
| `actions.ts` | Création et modification |
| [[sessionId]/](%5BsessionId%5D/index.md) | Une séance précise |

## Règles
- La classe choisie doit être dans l'école du formateur.
- La fin est après le début. Saisie en heure de Paris, stockage en UTC (EQ-10).
