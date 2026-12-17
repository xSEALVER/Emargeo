# lib/

Tout ce qui n'est pas de l'affichage.

| Élément | Rôle | Responsable |
|---|---|---|
| `hmac.ts` | HMAC et comparaison à temps constant, communs au jeton et au code (EQ-09) | Kandyss |
| `qr-token.ts` | Jeton du QR code, dont `verifyToken` (EF-11, EQ-09) | Kandyss |
| `session-code.ts` | Code à 6 chiffres, dont `verifyCode` (EF-12, EQ-09) | Kandyss |
| [auth/](auth/index.md) | Auth.js et droits | Eric |
| [rules/](rules/index.md) | Règles métier pures | Kandyss |
| [services/](services/index.md) | Accès à la base | selon le domaine |
| `db.ts` | Client Prisma unique | Kandyss |
| `dates.ts` (proposé) | Affichage en Europe/Paris (EQ-10) | Kandyss |
| `emploi-du-temps.ts` | Semaines à l'heure de Paris, état d'une séance pour l'étudiant (présent, absent, en cours, à venir) et signature possible (EF-72). Pur, réutilise `rules/appel.ts` | Eric |
| `username.ts` | Génération de `prenom.nom` (EF-40) | Eric |
| `password.ts` | Hachage et mot de passe temporaire (EF-41, EF-48) | Eric |
| `csv.ts` (proposé) | Écriture du CSV (EF-15) | Kandyss |
| `camarades.ts` | Lit les images de `public/camarades/` (EF-71) | Kandyss |

## Jeton et code
- Calculés par HMAC à partir de la séance et d'un secret d'environnement. Le jeton est stable pendant la séance; le code dépend aussi de la période de 35 s. Rien n'est stocké (EQ-09).
- Jeton : valable pendant toute la période où les signatures sont ouvertes pour cette séance, et uniquement pour celle-ci. Code : nouveau toutes les 35 s, avec 10 s de tolérance.
- Le calcul du jeton et celui du code doivent être distincts, pour que l'un ne révèle pas l'autre.
- Comparaison à temps constant.
- L'heure est un paramètre, pour tester sans attendre.
- Ces fichiers ne doivent jamais être importés par un composant client. Le secret est `QR_SECRET` (voir `.env.example`), absent du navigateur.
- Les durées (35 s, 10 s) sont dans [rules/durees.ts](rules/durees.ts).
