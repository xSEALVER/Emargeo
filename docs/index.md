# docs/

**Responsable :** à deux.

## Contenu prévu
- `CONTRAT.md` (proposé) : le contrat d'interface cité dans EXIGENCES.md. **Il reste à écrire et à valider à deux avant de coder.**

## Ce que le contrat doit fixer
- `verifyToken` et `verifyCode` : paramètres et valeur de retour. Eric code avec de fausses versions en attendant celles de Kandyss, les signatures doivent donc être identiques.
- `POST /api/presences/code` et `POST /api/presences` : corps, réponse, codes HTTP.
- La liste des erreurs d'EF-22, EF-23, EF-29 et EF-43 : mauvais code, trop d'essais, QR invalide ou d'une autre séance, signatures fermées, trop tard, déjà signé, non inscrit.
- Les événements du suivi en direct (EF-13).
- La taille maximale de la signature (EQ-11).
