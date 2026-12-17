# lib/rules/

Règles métier pures : ni base, ni réseau, ni horloge (l'heure est un paramètre). Donc faciles à tester. **Responsable :** Kandyss.

| Règle | Exigence |
|---|---|
| Signatures ouvertes : du début jusqu'à 15 minutes après, ou jusqu'à la fermeture si elle arrive avant (`signature.ts`) | EF-14, EF-55 |
| Présent : une ligne `Presence` non retirée, créée seulement pour un élève marqué présent à l'appel | EF-45, EF-58 |
| Absent : inscrit, sans présence, une fois les signatures terminées; un élève marqué absent ne peut pas signer pour changer ce statut | EF-58, EF-59 |
| Au plus 5 essais par minute (`signature.ts`) | EF-23 |
| 3 minutes pour signer après un code accepté (`signature.ts`) | EF-24 |
| Appréciable : présence non retirée, signature dessinée par l'étudiant pendant la séance (ni réutilisée, ni faite par le formateur) | EF-68 |
| Appel modifiable tant que les signatures ne sont pas terminées, y compris avant le début (`appel.ts`) | EF-58, EF-63 |
| Un élève qui a signé ne passe pas en absent sans retrait de sa signature (`appel.ts`) | EF-45, EF-58 |
| Au plus 10 élèves inscrits par classe | EF-70 |
| Compte bloqué après 5 mots de passe faux d'affilée, jusqu'au déblocage par un admin (`durees.ts`, **proposé**) | |
| Création d'une séance : heure de Paris convertie en UTC, horaires proposés selon la demi-journée, fin après le début (`creation-seance.ts`) | EF-10, EF-64, EQ-10 |
| Identifiant lisible d'une séance : `formateur-classe-matiere-AAAA-MM-JJ-matin` ou `-apres-midi`, à l'heure de Paris (`id-seance.ts`) | EF-10, EF-64 |
| Camarade d'un élève : tirage à partir de l'identifiant de la séance, stable pendant la séance, différent d'une séance à l'autre, jamais le même pour deux élèves de la séance | EF-71 |
| Points bonus : nombre de présences appréciées et non retirées, calculé, jamais stocké | EF-68, EF-69 |

## Règles
- Ces durées et limites (10 élèves) sont écrites une seule fois, ici.
- Aucun statut « en retard » (décision 7).
