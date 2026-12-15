# .github/workflows/

**Responsable :** Eric. **Exigences :** EQ-04, EQ-05.

## Fichiers prévus
- `ci.yml` : sur chaque Pull Request, installation, vérification TypeScript, migrations sur une base PostgreSQL de service, `npm test`, puis `npx playwright test`.

## Règles
- Secrets de test propres à la CI, jamais ceux de la production.
- GitHub ignore ce fichier `index.md` : seuls les `.yml` sont exécutés.
