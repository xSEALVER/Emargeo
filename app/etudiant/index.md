# app/etudiant/

Espace de l'étudiant, pensé pour le téléphone. **Responsable :** Eric. **Exigences :** EF-20 à EF-29, EF-43, EF-72, EQ-01.

| Dossier | Écran |
|---|---|
| [scan/](scan/index.md) | Scanner le QR code |
| [seances/](seances/index.md) | Saisir le code, puis signer |
| [historique/](historique/index.md) | Présences et absences |

## Fichiers prévus
- `layout.tsx` : navigation de l'espace. `page.tsx` : accueil avec la séance en cours, un gros bouton « Scanner » et l'emploi du temps de la semaine (EF-72).

## Parcours
```
scan  ->  code à 6 chiffres  ->  écran vert  ->  signature (3 min)  ->  confirmation
```

## Règles
- Gros boutons, peu de saisie (EQ-01).
- Les écrans n'autorisent rien : chaque contrôle est refait sur le serveur.
