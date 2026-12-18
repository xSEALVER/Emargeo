# scripts/

**Responsable :** Kandyss.

| Fichier | Rôle |
|---|---|
| `video-parcours-eleve.mjs` | Enregistre la vidéo de démonstration du parcours élève : `npm run video` |

## Vidéo du parcours élève
- À lancer à la racine du dépôt, avec `docker compose up` déjà lancé. Une autre adresse que `http://localhost:3000` se donne dans `EMARGEO_URL`.
- Le seed est relancé au début : les séances de démo en cours repartent de zéro.
- Comptes de démo : Sophie Bernard (formatrice) et Lucas Moreau (élève), séance « Into the Spider-Verse — croquis ».
- Déroulé : Sophie marque Lucas présent, Lucas scanne le QR code, Sophie affiche le code, Lucas le tape puis dessine sa signature d'artiste (une maison au soleil, une couleur par élément, avec un trait raté annulé), et Sophie voit « A signé ».
- Le scan est simulé : Chromium reçoit une fausse caméra qui filme le QR code projeté, et c'est le lecteur de l'application qui le lit. L'image de la caméra fait au moins 640 px de haut, sinon le lecteur refuse la caméra.
- Résultat : `public/video/parcours-eleve.webm`, les deux écrans côte à côte. Il remplace la vidéo précédente.
