# app/formateur/

Espace du formateur. **Responsable :** Kandyss. **Exigences :** EF-10 à EF-15, EF-32, EF-42, EF-44, EF-45, EF-48, EF-52, EF-57, EF-68.

| Dossier | Écran |
|---|---|
| [seances/](seances/index.md) | Créer, projeter, suivre et fermer une séance |
| [classes/](classes/index.md) | Classes et inscriptions |
| [etudiants/](etudiants/index.md) | Comptes étudiants |

## Fichiers prévus
- `layout.tsx` : navigation de l'espace. `page.tsx` : accueil.

## Règles
- **École :** l'école vient toujours du compte connecté, jamais du formulaire (EF-32).
- **Propriété :** une séance n'est accessible qu'au formateur qui l'a créée (EF-44). Les classes sont partagées entre les formateurs de l'école (EF-57).
