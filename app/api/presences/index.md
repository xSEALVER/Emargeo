# app/api/presences/

Le cœur de l'émargement. **Responsables :** Eric pour les routes, Kandyss pour les règles. **Exigences :** EF-21 à EF-27, EF-29, EF-43, EF-55, EF-58.

## Fichiers prévus
- `code/route.ts` : `POST /api/presences/code`
- `route.ts` : `POST /api/presences`

## `POST /api/presences/code`
1. Étudiant connecté et inscrit à la classe, sinon 403 (EF-43); s'il a été marqué absent à l'appel, refuser la signature (EF-58).
2. Signatures ouvertes : séance commencée, moins de 15 minutes, non fermée (EF-55).
3. Pas déjà signé (EF-26).
4. Moins de 5 essais dans la dernière minute, comptés dans `CodeAttempt` (EF-23).
5. `verifyToken` sur le jeton du QR scanné : il reste identique pendant la séance et n'est accepté que pour cette séance lorsque les signatures sont ouvertes (EF-11, EF-29).
6. `verifyCode`, puis enregistrement de l'essai, réussi ou non.

## `POST /api/presences`
1. Refaire les contrôles 1 à 3 : la situation a pu changer depuis le code; un élève marqué absent ne peut pas signer.
2. Essai réussi depuis moins de 3 minutes, lu dans `CodeAttempt` (EF-24).
3. Signature non vide et de taille acceptée (EF-27, EQ-11).
4. Créer la présence et sa ligne `PresenceLog` dans une même transaction.

## Règles
- Ne jamais accepter `studentId` ni l'heure depuis le navigateur.
- Deux envois simultanés : la contrainte unique de la base tranche, et l'erreur devient « déjà signé ».
