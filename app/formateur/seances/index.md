# app/formateur/seances/

**Responsable :** Kandyss. **Exigences :** EF-10, EF-44.

| Élément | Rôle |
|---|---|
| `page.tsx` (prévu) | Liste des séances du formateur. Pour l'instant, la liste est sur l'accueil `/formateur` |
| `nouvelle/page.tsx` | Création d'une séance **du jour** : titre, classe, matière, heure de début et de fin. Horaires proposés : la demi-journée en cours (EF-64). Ensuite, l'écran projeté s'ouvre |
| `actions.ts` | Création (fait) et modification (prévu) |
| [[sessionId]/](%5BsessionId%5D/index.md) | Une séance précise |

## Règles
- La classe choisie doit être dans l'école du formateur.
- La fin est après le début. Saisie en heure de Paris, stockage en UTC (EQ-10).
- Une séance déjà terminée ne peut pas être créée.
- Même formateur, classe, matière et demi-journée : l'identifiant prend `-2`, `-3`...
