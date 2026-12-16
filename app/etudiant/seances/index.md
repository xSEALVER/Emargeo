# app/etudiant/seances/

**Responsable :** Eric. **Exigences :** EF-21 à EF-27, EF-29, EF-43, EF-55, EF-62, EF-66, EF-67.

## Fichiers prévus
- `[sessionId]/code/page.tsx` : saisie des 6 chiffres.
- `[sessionId]/signature/page.tsx` : signature d'artiste au doigt avec `react-signature-canvas`, ou réutilisation de la dernière signature.

## Page du code
- Bon code : écran vert, puis page de signature (EF-21).
- Mauvais code : animation de refus et message exact d'EF-22. Le thème de l'animation est à choisir avec Eric.
- Plus de 5 essais par minute : refus (EF-23).

## Page de signature
- Inaccessible sans code accepté depuis moins de 3 minutes (EF-24).
- Signature vide refusée à l'écran et sur le serveur (EF-27).
- Le compte à rebours est indicatif : seule l'heure du serveur compte (EF-25).
- **Signature d'artiste (EF-66) :** 5 ronds de couleur au-dessus de la zone (noir par défaut), une gomme, une flèche retour qui annule le dernier trait, et « Effacer ». La zone invite à dessiner sa signature d'artiste, pas un simple paraphe.
- **Réutiliser (EF-67) :** si l'étudiant a déjà une signature dessinée par lui, un bouton « Réutiliser ma signature » l'envoie sans redessiner, avec un aperçu. Rappeler que seul un nouveau dessin peut rapporter le point bonus (EF-68).
- Voir le contrat ([docs/CONTRAT.md](../../../docs/CONTRAT.md), section 5) pour le corps de la requête dans les deux cas.

## Message de fin
- Affiché sur la page de signature, une fois la présence enregistrée par le serveur : « Ta présence est enregistrée. Tu peux suivre ton cours. » (EF-62).
- Si l'enregistrement échoue, afficher l'erreur, jamais ce message.

Ces pages appellent [app/api/presences/](../../api/presences/index.md).
