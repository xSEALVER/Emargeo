# app/api/sessions/

**Responsable :** Kandyss. **Exigences :** EF-11 à EF-13, EF-15, EF-44, EQ-06. Routes **proposées**, à valider.

## Fichiers prévus
- `[sessionId]/live/route.ts` : flux SSE avec la liste des présences, le jeton du QR et le code du moment. Une seule connexion suffit à tout l'écran projeté.
- `[sessionId]/export/route.ts` : fichier CSV.

## Règles
- Réservé au formateur propriétaire. C’est-à-dire celui qui a créé la session. (Il va pouvoir voir, fermer, exporter et modifier sa séance.)
- **Direct :** le serveur envoie automatiquement au navigateur les mises à jour des présences et du code (renouvelé toutes les 35 s). Le jeton du QR reste identique pendant la séance. Pas d'événement en mémoire : avec plusieurs instances, la signature peut arriver sur une autre (EQ-06).
- Arrêter la lecture quand le navigateur se déconnecte.
- **CSV :** inclure les absents (inscrits sans présence), et neutraliser les cellules commençant par `=`, `+`, `-` ou `@`, qu'un tableur exécuterait comme une formule.