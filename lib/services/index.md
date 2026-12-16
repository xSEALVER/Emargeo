# lib/services/

Un fichier par domaine : requêtes Prisma et transactions. Noms de fichiers **proposés**.

| Fichier | Contenu | Responsable |
|---|---|---|
| `ecoles.ts` | Écoles | Eric |
| `formateurs.ts` | Comptes formateurs | Eric |
| `matieres.ts` | Matières | Eric |
| `classes.ts` | Classes et inscriptions | Kandyss |
| `etudiants.ts` | Comptes étudiants, utilisé aussi par l'écran du super admin | Kandyss |
| `sessions.ts` | Séances, fermeture | Kandyss |
| `presences.ts` | Appel, retrait, signature par le formateur, liste, absents | Kandyss |
| `signature.ts` | Essais de code, signature, historique étudiant | Eric |

`presences.ts` et `signature.ts` sont séparés pour que chacun travaille dans son fichier.

## Règles
- Toute liste est filtrée par école, sauf pour le super admin (EF-32, EQ-07).
- Ne jamais renvoyer `passwordHash`.
- **Resignature (EF-45) :** la base n'accepte qu'une ligne par étudiant et par séance. Après un retrait, on réutilise la ligne : nouvelle signature, nouvelle heure, `removedAt` et `removedReason` vidés.
- Signature, retrait et resignature écrivent chacun une ligne `PresenceLog` (`SIGNE`, `RETIRE`, `RESIGNE`), dans la même transaction.
