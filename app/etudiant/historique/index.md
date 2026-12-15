# app/etudiant/historique/

**Responsable :** Eric. **Exigences :** EF-28, EF-59.

## Fichiers prévus
- `page.tsx` : séances de ses classes, avec présent ou absent.

## Règles
- L'étudiant ne voit que son propre historique.
- Les absences sont calculées, jamais lues en base (EF-59) : voir [lib/rules/](../../../lib/rules/index.md).
- Une séance à venir ou encore ouverte à la signature n'est pas une absence.
