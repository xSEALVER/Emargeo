# components/etudiant/

**Responsable :** Eric. **Exigences :** EF-20 à EF-29, EF-66, EF-67, EF-69, EQ-01.

## Contenu prévu
- Lecteur de QR code.
- Saisie du code, avec clavier numérique sur téléphone.
- Écran vert et animation de refus. Respecter le réglage « réduire les animations » du téléphone.
- Zone de signature d'artiste : 5 ronds de couleur, gomme, flèche retour (annuler le dernier trait), « Effacer » (EF-66). Ronds et boutons assez grands pour le doigt (EQ-01).
- Bouton « Réutiliser ma signature » avec aperçu (EF-67).
- Marque « appréciée » et total de points bonus dans l'historique (EF-69).
- Messages d'erreur d'EF-29.

## Fichiers
| Fichier | Rôle |
|---|---|
| `emploi-du-temps.tsx` | Grille de la semaine et changement de semaine (EF-72) |
| `carte-seance.tsx` | Une séance : matière, heures, formateur, classe, état. Liseré aurore quand l'élève peut signer |
| `eclaboussures.tsx` | Taches de peinture sur les bords du fond, tirées à partir de l'élève et de la semaine : stables au rechargement, différentes chaque semaine |
| `seance-du-moment.tsx` | Carte noire en haut : séance où l'on peut signer, sinon en cours, sinon la prochaine. Gros bouton « Scanner le QR code » vers `/etudiant/scan`, actif pendant la séance. S'illumine (liseré aurore) quand l'élève peut signer |
| `bouton-scanner.tsx` | Lien « Scanner le QR code » qui attend 0,35 s avant de changer de page, pour laisser voir la tache de peinture |
| `touche-peinture.tsx` | Petite tache de peinture au clic, qui s'efface en 0,9 s. Ne bloque pas le clic ; absente si « réduire les animations » |
| `rafraichir.tsx` | Recharge la page toutes les 30 s, onglet visible seulement |

## Liseré aurore
Classe `.lisere-aurore` dans `app/globals.css` : un trait vert, cyan et violet fait le tour de la bordure en boucle, avec un halo flouté. Seule couleur de l'interface hors des élèves, validée par l'équipe. Immobile si le téléphone demande de réduire les animations.

## Atelier (accueil étudiant)
Classes `.curseur-pinceau` (curseur en forme de pinceau, pointe en bas à gauche), `.fond-toile` (grain de lin sur le fond) et `.toile` (séance en petite toile sur châssis : face blanche, tranche de 5 px, ombre) dans `app/globals.css`. Les éclaboussures sont une exception colorée voulue par l'équipe, légères (opacité 0,18 à 0,32) et posées sur les bords pour ne pas gêner la lecture.
