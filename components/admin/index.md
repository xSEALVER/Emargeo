# components/admin/

**Responsable :** Eric. **Exigences :** EF-51, EF-54, EF-56, EF-61.

Contenu prévu : formulaires et tableaux des écoles, des formateurs, des étudiants et des matières.

| Fichier | Rôle |
|---|---|
| `creer-compte-form.tsx` | Création d'un compte formateur ou étudiant ; affiche une seule fois l'identifiant et le mot de passe temporaire (EF-48) |
| `ligne-compte.tsx` | Une ligne du tableau des comptes ; « Modifier » la transforme en formulaire (prénom, nom, identifiant, rôle, école), avec le message d'erreur du serveur en dessous |
| `creer-ecole-form.tsx` | Liste des écoles et ajout d'une école (EF-30) ; un nom déjà pris, même avec d'autres majuscules, est refusé |
