# prisma/

**Responsable :** Kandyss. **Exigences :** EF-30, EF-31, EF-47, EF-67, EF-68, EQ-07, EQ-10.

## Contenu prévu
- [schema.prisma](schema.prisma) : schéma de la base.
- `migrations/` : générées par Prisma, jamais modifiées une fois partagées.
- `seed.ts` : données de démonstration (EF-47).

## Règles
- Tout changement de schéma est validé à deux : l'autre partie en dépend.
- `Session.ecoleId` répète l'école de la classe : le remplir depuis la classe, jamais depuis un formulaire.
- Le seed peut être relancé sans créer de doublons, puisqu'il s'exécute au lancement de Docker.
- Le seed crée des séances proches de l'heure de lancement : on ne peut signer que pendant 15 minutes, une date fixe rendrait la démo impossible.
- Le seed crée des matières artistiques (2D, 3D, peinture, dessin, sculpture), et quelques présences passées, dont des signatures appréciées, pour montrer les points bonus dans la démo.

## Changements proposés (signature d'artiste)
À valider à deux avant de modifier `schema.prisma` :
- `Presence.reused Boolean @default(false)` : signature reprise d'une séance précédente (EF-67).
- `Presence.appreciatedAt DateTime?` : vide = non appréciée ; rempli = 1 point bonus (EF-68).
- Aucun total stocké : les points sont comptés à la demande.
