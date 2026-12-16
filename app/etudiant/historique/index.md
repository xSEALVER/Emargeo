# app/etudiant/historique/

**Responsable :** Eric. **Exigences :** EF-28, EF-59, EF-69.

## Fichiers prévus
- `page.tsx` : séances de ses classes, avec présent ou absent, la marque « appréciée » sur les signatures appréciées, et le total de points bonus en haut.

## Règles
- L'étudiant ne voit que son propre historique.
- Les absences sont calculées, jamais lues en base (EF-59) : voir [lib/rules/](../../../lib/rules/index.md).
- Une séance à venir ou encore ouverte à la signature n'est pas une absence.
- Le total de points est calculé (présences appréciées et non retirées), jamais stocké : voir [lib/rules/](../../../lib/rules/index.md).
