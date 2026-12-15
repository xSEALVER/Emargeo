# app/etudiant/seances/

**Responsable :** Eric. **Exigences :** EF-21 à EF-27, EF-29, EF-43, EF-55.

## Fichiers prévus
- `[sessionId]/code/page.tsx` : saisie des 6 chiffres.
- `[sessionId]/signature/page.tsx` : signature au doigt avec `react-signature-canvas`.

## Page du code
- Bon code : écran vert, puis page de signature (EF-21).
- Mauvais code : animation de refus et message exact d'EF-22. Le thème de l'animation est à choisir avec Eric.
- Plus de 5 essais par minute : refus (EF-23).

## Page de signature
- Inaccessible sans code accepté depuis moins de 3 minutes (EF-24).
- Signature vide refusée à l'écran et sur le serveur (EF-27).
- Le compte à rebours est indicatif : seule l'heure du serveur compte (EF-25).

Ces pages appellent [app/api/presences/](../../api/presences/index.md).
