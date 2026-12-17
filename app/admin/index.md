# app/admin/

Espace du super admin. **Responsable :** Eric. **Exigences :** EF-51, EF-54, EF-56, EF-61.

| Dossier | Écran |
|---|---|
| [ecoles/](ecoles/index.md) | Écoles du centre |
| [formateurs/](formateurs/index.md) | Comptes formateurs |
| [etudiants/](etudiants/index.md) | Comptes étudiants |
| [matieres/](matieres/index.md) | Matières |

## Fichiers
- `page.tsx` : accueil. Formulaire de création d'un compte formateur ou étudiant, avec son école (EF-51, EF-61), formulaire d'ajout d'une école (EF-30), et liste des comptes de toutes les écoles (EF-54), avec une colonne « Connexion » (débloquer un compte) et une colonne « Actions » pour modifier un compte (EF-51).
- `actions.ts` : Server Actions de création et de modification d'un compte (`lib/services/comptes.ts`) et d'une école (`lib/services/ecoles.ts`), et déblocage d'un compte bloqué après 5 mots de passe faux (**proposé**).
- `layout.tsx` (prévu) : navigation de l'espace.

## Règles
- Le super admin voit toutes les écoles, mais ne signe pas et ne crée pas de séance (EF-54).
- Modifier un compte : prénom, nom, identifiant (saisi à la main, format `prenom.nom`, unique), rôle et école. Le rôle et l'école ne changent pas si le compte a déjà des données : séances pour un formateur, classes, appel ou présences pour un étudiant (décision d'Eric du 17/12/2026).
