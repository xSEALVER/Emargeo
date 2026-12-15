# lib/rules/

Règles métier pures : ni base, ni réseau, ni horloge (l'heure est un paramètre). Donc faciles à tester. **Responsable :** Kandyss.

| Règle | Exigence |
|---|---|
| Signatures ouvertes : du début jusqu'à 15 minutes après, ou jusqu'à la fermeture si elle arrive avant | EF-14, EF-55 |
| Présent : une ligne `Presence` non retirée | EF-45, EF-58 |
| Absent : inscrit, sans présence, une fois les signatures terminées | EF-59 |
| Au plus 5 essais par minute | EF-23 |
| 3 minutes pour signer après un code accepté | EF-24 |

## Règles
- Ces durées sont écrites une seule fois, ici.
- Aucun statut « en retard » (décision 7).
