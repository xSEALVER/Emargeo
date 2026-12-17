# components/formateur/camarades/

Les camarades : un petit personnage par élève présent, qui se promène en bas de l'écran du formateur. **Responsable :** Kandyss. **Exigences :** EF-71, EF-70.

## Fichiers prévus
- `Camarades.tsx` (`"use client"`) : la bande en bas de l'écran, qui reçoit la liste des élèves présents avec leur personnage.
- `Camarade.tsx` : un personnage, son étiquette et sa promenade.

Les images sont dans [public/camarades/](../../../public/camarades/) (`camarade_1.png`, `camarade_2.png`...). L'attribution d'un personnage à un élève est une règle pure, dans [lib/rules/](../../../lib/rules/index.md).

## Où il s'affiche
- Sur [app/formateur/seances/[sessionId]/](../../../app/formateur/seances/[sessionId]/index.md), sur l'écran projeté, qui montre en même temps le QR code, le code et la liste d'appel.
- Quand le formateur glisse un interrupteur, la page ajoute ou retire le personnage tout de suite, sans attendre le serveur.
- La liste vient de l'état de l'appel sur la page (`EcranSeance`), sans aller-retour au serveur. Si un autre écran en a besoin plus tard, elle pourra venir du flux SSE ([app/api/sessions/](../../../app/api/sessions/index.md)), qui envoie `present` et `camarade` pour chaque élève.

## Apparence
- Personnage d'environ 80 px de haut, collé au bas de l'écran, au-dessus de tout le reste, sans cacher le QR code ni le code.
- Au-dessus de la tête, le prénom (premier mot de `name`) dans une étiquette arrondie : fond blanc, texte noir. Le prénom seul, rien d'autre : l'écran est projeté.
- Un nouveau personnage arrive avec une petite apparition (fondu ou saut).

## Promenade
- Chaque personnage marche vraiment : de gauche à droite et de droite à gauche sur toute la largeur, avec demi-tour aux bords et de temps en temps au hasard.
- L'image est retournée selon le sens de la marche (`scaleX(-1)`).
- Chacun a sa vitesse et fait des pauses de temps en temps, pour que le groupe ne bouge pas d'un bloc.
- Animation en `requestAnimationFrame` sur `transform` (pas `left`), pour rester fluide avec 10 personnages.
- Réglage « réduire les animations » de l'ordinateur : personnages immobiles, alignés en bas.
- La promenade se fait seulement dans le navigateur : rien n'est envoyé au serveur.

## Règles
- Au plus 10 élèves par classe (EF-70), donc au plus 10 personnages à l'écran.
- Il faut au moins autant d'images que d'élèves dans la classe (10 au plus) pour que deux élèves n'aient jamais le même personnage. Avec 20 images, c'est garanti ; avec moins de 10, des personnages se répètent.
- Ajouter une image : la déposer dans `public/camarades/` en PNG à fond transparent, de taille proche des autres (150 × 150 px au maximum). C'est tout : `lib/camarades.ts` lit le dossier. 25 images aujourd'hui.
