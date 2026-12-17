# components/admin/

**Responsable :** Eric. **Exigences :** EF-51, EF-54, EF-56, EF-61.

Contenu prévu : formulaires et tableaux des écoles, des formateurs, des étudiants et des matières.

| Fichier | Rôle |
|---|---|
| `creer-compte-form.tsx` | Création d'un compte formateur ou étudiant ; affiche une seule fois l'identifiant et le mot de passe temporaire (EF-48) |
| `ligne-compte.tsx` | Un compte de la liste : `LigneCompte` (ligne du tableau, à partir de la tablette) et `CarteCompte` (carte empilée, sur téléphone). « Modifier » ouvre le formulaire (prénom, nom, identifiant, rôle, école, avec titre et exemple pour chaque champ) ; colonne « Connexion » pour débloquer un compte |
| `creer-ecole-form.tsx` | Liste des écoles et ajout d'une école (EF-30) ; un nom déjà pris, même avec d'autres majuscules, est refusé |

## Affichage
- Téléphone : tout est empilé, les comptes en cartes. Tablette : le tableau. Grand écran (à partir de 1280 px) : formulaires à gauche, tableau à droite. Rien ne doit dépasser de l'écran, de 320 px à 1440 px.
