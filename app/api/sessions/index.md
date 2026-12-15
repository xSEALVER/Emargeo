# app/api/sessions/

**Responsable :** Kandyss. **Exigences :** EF-11 à EF-13, EF-15, EF-44, EQ-06. Routes **proposées**, à valider.

## Fichiers prévus
- `[sessionId]/live/route.ts` : flux SSE avec la liste des présences, le jeton du QR et le code du moment. Une seule connexion suffit à tout l'écran projeté.
- `[sessionId]/export/route.ts` : fichier CSV.

## Règles
- Réservé au formateur propriétaire (EF-44).
- **Direct :** le flux relit la base à intervalle court (2 s par exemple). Pas d'événement en mémoire : avec plusieurs instances, la signature peut arriver sur une autre (EQ-06).
- Arrêter la lecture quand le navigateur se déconnecte.
- **CSV :** inclure les absents (inscrits sans présence), et neutraliser les cellules commençant par `=`, `+`, `-` ou `@`, qu'un tableur exécuterait comme une formule.
