# app/api/

| Route | Méthode | Rôle | Responsable | Statut |
|---|---|---|---|---|
| `/api/auth/[...nextauth]` | GET, POST | Auth.js | Eric | imposée par Auth.js |
| `/api/presences/code` | POST | Vérifier le code | Eric | fixée |
| `/api/presences` | POST | Enregistrer la signature | Eric | fixée |
| `/api/sessions/[sessionId]/live` | GET | Suivi en direct (SSE) | Kandyss | proposée |
| `/api/sessions/[sessionId]/export` | GET | Export CSV | Kandyss | proposée |

Détails : [auth/](auth/index.md), [presences/](presences/index.md), [sessions/](sessions/index.md).

## Ordre des contrôles dans chaque route
1. Connecté, sinon 401.
2. Bon rôle, et propriétaire ou inscrit, sinon 403.
3. Données reçues valides, sinon 400.
4. Appel du service, puis réponse.

Les codes d'erreur métier sont à fixer dans le contrat ([docs/](../../docs/index.md)).
