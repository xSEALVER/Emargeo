# tests/

| Dossier | Outil | Contenu |
|---|---|---|
| [unit/](unit/index.md) | Vitest | Règles, jeton, code, identifiants |
| [api/](api/index.md) | Vitest | Routes et services |
| [e2e/](e2e/index.md) | Playwright | Parcours complet |

## Règles
- Une tâche n'est finie que si `npm test` et `npx playwright test` passent.
- Citer l'exigence dans le nom du test, par exemple « EF-55 : refuse après 15 minutes ».
- Vitest ne doit pas exécuter les fichiers de `e2e/`.
