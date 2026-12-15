# lib/

Tout ce qui n'est pas de l'affichage.

| Élément | Rôle | Responsable |
|---|---|---|
| `qr-token.ts` | Jeton du QR code, dont `verifyToken` (EF-11, EQ-09) | Kandyss |
| `session-code.ts` | Code à 6 chiffres, dont `verifyCode` (EF-12, EQ-09) | Kandyss |
| [auth/](auth/index.md) | Auth.js et droits | Eric |
| [rules/](rules/index.md) | Règles métier pures | Kandyss |
| [services/](services/index.md) | Accès à la base | selon le domaine |
| `db.ts` (proposé) | Client Prisma unique | Kandyss |
| `dates.ts` (proposé) | Affichage en Europe/Paris (EQ-10) | Kandyss |
| `username.ts` (proposé) | Génération de `prenom.nom` (EF-40) | Eric |
| `password.ts` (proposé) | Hachage et mot de passe temporaire (EF-41, EF-48) | Eric |
| `csv.ts` (proposé) | Écriture du CSV (EF-15) | Kandyss |

## Jeton et code
- Calculés par HMAC à partir de la séance, de la période de temps et d'un secret d'environnement. Rien n'est stocké (EQ-09).
- Jeton : nouveau toutes les 10 s, valable 90 s. Code : nouveau toutes les 60 s, 10 s de tolérance.
- Le calcul du jeton et celui du code doivent être distincts, pour que l'un ne révèle pas l'autre.
- Comparaison à temps constant.
- L'heure est un paramètre, pour tester sans attendre.
- Ces fichiers ne doivent jamais être importés par un composant client.
