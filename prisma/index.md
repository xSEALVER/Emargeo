# prisma/

**Responsable :** Kandyss. **Exigences :** EF-30, EF-31, EF-47, EQ-07, EQ-10.

## Contenu prévu
- [schema.prisma](schema.prisma) : schéma de la base.
- `migrations/` : générées par Prisma, jamais modifiées une fois partagées.
- `seed.ts` : données de démonstration (EF-47).

## Règles
- Tout changement de schéma est validé à deux : l'autre partie en dépend.
- `Session.ecoleId` répète l'école de la classe : le remplir depuis la classe, jamais depuis un formulaire.
- Le seed peut être relancé sans créer de doublons, puisqu'il s'exécute au lancement de Docker.
- Le seed crée des séances proches de l'heure de lancement : on ne peut signer que pendant 15 minutes, une date fixe rendrait la démo impossible.
