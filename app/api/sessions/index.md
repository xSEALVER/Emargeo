# app/api/sessions/

**Responsable :** Kandyss. **Exigences :** EF-11 à EF-13, EF-15, EF-44, EQ-06. Routes **proposées**, à valider.

## Fichiers prévus
- `[sessionId]/live/route.ts` : flux SSE (Server-Sent Events) avec la liste des présences, le jeton du QR et le code du moment. Une seule connexion suffit à tout l'écran projeté.
- `[sessionId]/export/route.ts` : fichier CSV.

## Règles
- Réservé au formateur propriétaire. C’est-à-dire celui qui a créé la session. (Il va pouvoir voir, fermer, exporter et modifier sa séance.)
- **Direct :** le serveur envoie automatiquement au navigateur les mises à jour des présences et du code (renouvelé toutes les 35 s). Le jeton du QR reste identique pendant la séance. Pas d'événement en mémoire : avec plusieurs instances, la signature peut arriver sur une autre (EQ-06).
- L'appel du formateur fait foi : seuls les élèves marqués présents peuvent signer. Un élève marqué absent reste absent, même s'il reçoit le QR code et le code; sa signature est refusée.
- Arrêter la lecture quand le navigateur se déconnecte.
- Chaque élève du flux porte `present` (l'appel) et `camarade` (son personnage pour la séance), pour les camarades de l'écran du QR code (EF-71).
- **CSV :** inclure les absents (inscrits sans présence), ajouter les colonnes `signature_reutilisee` et `appreciee` (EF-69, voir le contrat), et neutraliser les cellules commençant par `=`, `+`, `-` ou `@`, qu'un tableur exécuterait comme une formule.