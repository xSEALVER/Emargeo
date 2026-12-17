# Contrat d'interface

> **Brouillon à valider à deux** (Kandyss et Eric). Il remplace `api.md`. Toute modification passe par une Pull Request.
> En cas de contradiction, [EXIGENCES.md](../EXIGENCES.md) a raison.
> Les éléments marqués **proposé** ne viennent pas d'EXIGENCES.md : à accepter ou à corriger.

## 1. Parcours
1. Le formateur ouvre la séance : le QR code, fixe pendant la séance, est projeté tout de suite, avec 6 cases vides en dessous (EF-11, EF-12).
2. Sur le même écran, il fait l'appel en faisant glisser l'interrupteur de chaque élève présent ; son camarade apparaît en bas de l'écran (EF-58, EF-71).
2 bis. Une fois chaque élève marqué, il clique sur « Afficher le code » : le code à 6 chiffres, qui change toutes les 35 s, remplit les cases (EF-12).
3. L'étudiant, connecté à son compte, **scanne le QR code** affiché par le formateur (EF-20).
4. **Il saisit le code** à 6 chiffres.
5. Le code est bon : **l'écran devient vert** (EF-21).
6. **Il signe** dans les 3 minutes (EF-24, EF-25) : il dessine sa signature d'artiste (couleurs, gomme, retour arrière : EF-66) ou réutilise sa dernière signature (EF-67).
7. **Un message de fin s'affiche** : « Ta présence est enregistrée. Tu peux suivre ton cours. » (EF-62).
8. La présence apparaît en direct chez le formateur (EF-13).
9. Plus tard, sur un écran non projeté, le formateur peut apprécier une signature dessinée : l'élève gagne 1 point bonus (EF-68).

Le code et la signature sont donc deux requêtes séparées.

## 2. Conventions
- JSON. Dates en ISO 8601 et en UTC (`2026-12-17T09:00:00Z`), affichées en Europe/Paris.
- Les identifiants sont des **textes** (`cuid`), comme dans le schéma Prisma. Exception : une séance a un identifiant lisible, `formateur-classe-matiere-date-demijournee` (par exemple `sophie-bernard-illustration-1-dessin-2026-12-17-matin`), fabriqué par `lib/rules/id-seance.ts`. C'est lui qui apparaît dans les liens et le QR code.
- **L'étudiant est identifié par sa connexion** (EF-02). Son identifiant n'est jamais envoyé par le navigateur, sinon il pourrait signer pour un autre.

## 3. Contenu du QR code (proposé)
```
https://<hôte>/etudiant/seances/<sessionId>/code?token=<token>
```

## 4. Fonctions partagées
Écrites par Kandyss, utilisées par Eric. **Livrées** : Eric peut remplacer ses fausses versions.

```ts
// lib/qr-token.ts
verifyToken(sessionId: string, token: string): boolean

// lib/session-code.ts
verifyCode(sessionId: string, code: string, now: Date): boolean
```
- Passer `now = new Date()` : l'heure du serveur, jamais celle du navigateur.
- Les deux ne lèvent jamais d'erreur sur une mauvaise entrée (vide, mal formée) : elles renvoient `false`. Elles lèvent une erreur seulement si `QR_SECRET` manque ou fait moins de 32 caractères.
- Côté formateur seulement (Kandyss) : `createToken(sessionId)` pour l'URL du QR code, `currentCode(sessionId, now)` pour le code affiché et son `expireLe`.
- `verifyToken` vérifie seulement que le jeton est celui de cette séance. L'ouverture des signatures est contrôlée à part, par la route.
- `verifyCode` accepte le code de la période de 35 s en cours, et le précédent pendant 10 s.

## 5. Routes de l'étudiant (Eric)

### `POST /api/presences/code`
```json
{ "sessionId": "cm4x8k2p00001", "token": "…", "code": "482913" }
```
Réponse `200`, où `signerAvant` est l'heure limite pour signer (EF-24) :
```json
{ "signerAvant": "2026-12-17T09:05:00Z" }
```

### `POST /api/presences`
Nouveau dessin :
```json
{ "sessionId": "cm4x8k2p00001", "signature": "data:image/png;base64,iVBORw0KGgo…" }
```
Réutilisation de la dernière signature (EF-67, **proposé**) :
```json
{ "sessionId": "cm4x8k2p00001", "reutiliser": true }
```
Exactement l'un des deux : `signature` ou `reutiliser`, sinon `CHAMP_MANQUANT`. Avec `reutiliser`, le navigateur n'envoie aucune image : le serveur reprend la dernière signature dessinée par l'étudiant lui-même (pas une signature faite par le formateur, EF-65) et enregistre la présence comme réutilisée.

Réponse `201` :
```json
{ "signedAt": "2026-12-17T09:03:12Z", "reutilisee": false }
```
L'écran de fin (EF-62) s'affiche seulement après cette réponse `201`, jamais avant.

Taille maximale de `signature` : 200 Ko (**proposé**, EQ-11). Les signatures en couleur pèsent plus lourd : à vérifier sur téléphone avant de figer la limite.

La page de signature est un Server Component : elle sait déjà, sans route, si l'étudiant a une signature à réutiliser, et peut l'afficher en aperçu à côté du bouton « Réutiliser ».

### Outils de dessin (EF-66)
- 5 ronds de couleur au-dessus de la zone. Un appui choisit la couleur du trait, noir par défaut. La couleur choisie est bien visible (rond entouré).
- Une gomme et une flèche retour qui annule le dernier trait. Le bouton « Effacer » vide toute la zone.
- Tout se passe dans le navigateur : la route reçoit seulement l'image finale.

## 6. Routes du formateur (Kandyss, proposées)
Réservées au formateur propriétaire de la séance (EF-44).

| Route | Réponse |
|---|---|
| `GET /api/sessions/[sessionId]/live` | Flux SSE |
| `GET /api/sessions/[sessionId]/export` | Fichier CSV |

Le flux envoie deux événements :
```
event: code
data: { "code": "482913", "expireLe": "2026-12-17T09:00:35Z" }

event: presences
data: [ { "studentId": "cm4x8…", "name": "Léa Martin", "present": true, "camarade": "camarade_7.png", "signedAt": "2026-12-17T09:03:12Z" } ]
```
`signedAt` vaut `null` tant que l'élève n'a pas signé. `present` reprend l'appel, et `camarade` est l'image du personnage de l'élève pour cette séance (EF-71, **proposé**). Un camarade s'affiche pour chaque élève dont `present` est vrai. Les signatures ne sont pas envoyées, car l'écran est projeté.

L'appel, la fermeture, le retrait d'une présence et l'appréciation passent par des Server Actions, pas par une route.

Colonnes du CSV ajoutées pour EF-69 (**proposé**) : `signature_reutilisee` (`oui`/`non`) et `appreciee` (`oui`/`non`). Vides pour un absent.

## 7. Erreurs
Toujours la même forme :
```json
{ "erreur": "CODE_INVALIDE", "message": "Ce code n'est pas le bon. Vérifie au tableau, ou va voir ton formateur." }
```

| HTTP | `erreur` | Quand | Code | Signature |
|---|---|---|---|---|
| 400 | `CHAMP_MANQUANT` | Champ absent ou vide | oui | oui |
| 400 | `QR_INVALIDE` | Jeton faux ou d'une autre séance (EF-29) | oui | |
| 400 | `CODE_INVALIDE` | Code faux ou expiré (EF-22) | oui | |
| 400 | `SIGNATURE_VIDE` | Zone de signature vide (EF-27) | | oui |
| 400 | `IMAGE_INVALIDE` | `signature` n'est pas un PNG lisible (data URL `image/png`, 8 bits, non entrelacé) (EQ-11, **proposé**) | | oui |
| 400 | `AUCUNE_SIGNATURE` | `reutiliser` demandé sans signature précédente dessinée par l'étudiant (EF-67, **proposé**) | | oui |
| 401 | `NON_CONNECTE` | Pas de connexion (EF-02) | oui | oui |
| 403 | `ACCES_REFUSE` | Mauvais rôle (EF-03) | oui | oui |
| 403 | `NON_INSCRIT` | Pas dans la classe (EF-43) | oui | oui |
| 403 | `APPEL_NON_FAIT` | Élève pas encore marqué à l'appel (EF-58) | oui | oui |
| 403 | `ELEVE_ABSENT` | Marqué absent à l'appel (EF-58) | oui | oui |
| 403 | `PAS_COMMENCEE` | La séance n'a pas commencé (EF-55) | oui | oui |
| 403 | `SIGNATURES_FERMEES` | Fermées par le formateur (EF-14) | oui | oui |
| 403 | `TROP_TARD` | Plus de 15 minutes après le début (EF-55) | oui | oui |
| 403 | `CODE_NON_VALIDE` | Aucun code accepté depuis moins de 3 minutes (EF-24) | | oui |
| 404 | `SEANCE_INCONNUE` | La séance n'existe pas | oui | oui |
| 409 | `DEJA_SIGNE` | Déjà signé (EF-26) | oui | oui |
| 413 | `SIGNATURE_TROP_LOURDE` | Image trop grande (EQ-11) | | oui |
| 429 | `TROP_D_ESSAIS` | Plus de 5 essais en une minute (EF-23) | oui | |

## 8. Appel
- Enregistré dans la table `Appel`, une ligne par élève et par séance. Pas de ligne : `APPEL_NON_FAIT`. `present` à faux : `ELEVE_ABSENT`.
- Chaque glissement d'interrupteur enregistre tout de suite la ligne (Server Action), sans bouton « valider l'appel ». Interrupteur à droite : `present` vrai ; ramené à gauche : `present` faux. Jamais touché : pas de ligne.
- Le QR code est projeté pendant l'appel : un élève peut déjà scanner et arriver sur la page du code, mais il ne connaît pas encore le code. S'il en tape un avant d'être marqué, il reçoit `APPEL_NON_FAIT` (« Attends que ton formateur te marque présent. »).
- « Afficher le code » termine l'appel : les élèves pas encore marqués sont enregistrés absents (`present` à faux). Il est actif dès qu'au moins un élève est présent. Le flux SSE envoie le code dès le début ; c'est l'écran qui le cache dans les cases vides avant le clic. Après un rechargement, si chaque élève a une ligne `Appel`, le code s'affiche directement.
- Un élève marqué absent par la fin de l'appel, puis arrivé dans les 15 minutes, est glissé à droite par le formateur et peut signer (EF-63).
- Le formateur peut corriger l'appel tant que les signatures sont ouvertes. Un élève arrivé dans les 15 minutes signe une fois marqué présent (EF-63).
- **Proposé :** pour passer à « absent » un élève qui a déjà signé, le formateur retire d'abord sa signature, avec un motif (EF-45). Sinon l'appel et la signature se contrediraient.

## 9. Signature par le formateur (EF-65)
- Server Action réservée au formateur propriétaire, pas de route. Elle reçoit la séance, l'élève, la signature dessinée par le formateur et le motif.
- Mêmes contrôles que pour l'élève (appel, signatures ouvertes, pas déjà signé, signature non vide et de taille acceptée), sans le QR code ni le code.
- Trace : une ligne `PresenceLog` dont `actorId` est le formateur et `reason` le motif. C'est ce qui distingue cette signature de celle d'un élève. Aucun champ à ajouter au schéma.
- Cette signature ne peut pas être appréciée (EF-68) et n'est jamais reprise par « Réutiliser » (EF-67).

## 9 bis. Appréciation et point bonus (EF-68, EF-69)
- Server Action réservée au formateur propriétaire, pas de route. Elle reçoit la séance, l'élève et `appreciee` (vrai pour apprécier, faux pour annuler).
- Les signatures sont affichées sur un écran non projeté, distinct de l'écran du QR code.
- Refusée si la présence est retirée, réutilisée ou faite par le formateur (EF-65).
- Pas de date limite : le formateur peut apprécier après la fermeture des signatures.
- Le retrait de la présence (EF-45) vide l'appréciation. Après une resignature, la nouvelle signature peut à nouveau être appréciée.
- 1 signature appréciée = 1 point. Le total d'un étudiant est le nombre de ses présences appréciées et non retirées : il est calculé, jamais stocké.
- Champs sur `Presence` (dans le schéma) : `reused Boolean @default(false)` et `appreciatedAt DateTime?` (vide = non appréciée).

## 10. Retard (EF-64)
Pas de statut « en retard ». Après 15 minutes, l'élève reçoit `TROP_TARD` et reste absent pour la séance, même s'il revient à la pause.

Il y a deux séances par jour, indépendantes : chacune a son appel, son QR code et sa signature. Un absent du matin peut donc signer l'après-midi.

| Séance | Horaires | Signature possible | Retour à la pause |
|---|---|---|---|
| Matin | 9 h à 13 h | de 9 h à 9 h 15 | 10 h 30 |
| Après-midi | 14 h à 17 h 45 | de 14 h à 14 h 15 | 15 h 30 |
