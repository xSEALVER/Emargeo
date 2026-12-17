# lib/services/

Un fichier par domaine : requêtes Prisma et transactions. Noms de fichiers **proposés**.

| Fichier | Contenu | Responsable |
|---|---|---|
| `comptes.ts` | Création des comptes formateurs et étudiants (identifiant, mot de passe temporaire, école), liste des comptes pour le super admin. À reprendre pour EF-48 au lieu d'écrire la création une deuxième fois | Eric |
| `ecoles.ts` | Écoles : liste et création (nom unique, sans tenir compte des majuscules) | Eric |
| `formateurs.ts` | Comptes formateurs | Eric |
| `matieres.ts` | Matières | Eric |
| `classes.ts` | Classes et inscriptions, limite de 10 élèves (EF-70) | Kandyss |
| `etudiants.ts` | Comptes étudiants, utilisé aussi par l'écran du super admin | Kandyss |
| `sessions.ts` | Séances du formateur pour son accueil, création d'une séance du jour (identifiant lisible fabriqué par `lib/rules/id-seance.ts`, suivi de `-2`, `-3`... s'il est déjà pris). Prévu : fermeture | Kandyss |
| `presences.ts` | Appel, retrait, signature par le formateur, liste, absents, appréciation (EF-68) | Kandyss |
| `emploi-du-temps.ts` | Séances de la semaine d'un étudiant, avec leur état (EF-72) | Eric |
| `signature.ts` | Essais de code, signature, réutilisation de la dernière signature (EF-67), historique étudiant avec les points (EF-69) | Eric |

`presences.ts` et `signature.ts` sont séparés pour que chacun travaille dans son fichier.

## Règles
- Toute liste est filtrée par école, sauf pour le super admin (EF-32, EQ-07).
- Ne jamais renvoyer `passwordHash`.
- **Resignature (EF-45) :** la base n'accepte qu'une ligne par étudiant et par séance. Après un retrait, on réutilise la ligne : nouvelle signature, nouvelle heure, `removedAt` et `removedReason` vidés.
- **Retrait et appréciation (EF-68) :** le retrait vide aussi l'appréciation (`appreciatedAt`, champ **proposé**). Une resignature repart sans appréciation et avec `reused` remis selon la nouvelle signature.
- Signature, retrait et resignature écrivent chacun une ligne `PresenceLog` (`SIGNE`, `RETIRE`, `RESIGNE`), dans la même transaction.
