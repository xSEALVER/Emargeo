# app/formateur/classes/

**Responsable :** Kandyss. **Exigences :** EF-32, EF-42, EF-53, EF-57, EF-70.

## Fichiers prévus
- `page.tsx` : classes de l'école et création.
- `[classeId]/page.tsx` : étudiants inscrits, ajout d'une inscription.
- `actions.ts` : création de classe, inscription.

## Règles
- L'étudiant et la classe doivent être tous deux dans l'école du formateur.
- **Au plus 10 élèves par classe (EF-70).** Le 11e est refusé avec un message clair (« Cette classe a déjà 10 élèves. »). La page affiche le nombre d'inscrits sur 10 et désactive l'ajout à 10. Le contrôle est refait sur le serveur, dans la même transaction que l'inscription, pour que deux ajouts simultanés ne dépassent pas 10.
- Le nom d'une classe sera unique dans son école. (Pas possible d'avoir Anglais 3 fois dans la même école. MAIS acceptable si tu le trouves dans une autre ville).
