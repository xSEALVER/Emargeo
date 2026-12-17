# app/etudiant/

Espace de l'étudiant, pensé pour le téléphone. **Responsable :** Eric. **Exigences :** EF-20 à EF-29, EF-43, EF-72, EQ-01.

| Dossier | Écran |
|---|---|
| [scan/](scan/index.md) | Scanner le QR code |
| [seances/](seances/index.md) | Saisir le code, puis signer |
| [historique/](historique/index.md) | Présences et absences |

## Fichiers
- `page.tsx` : accueil avec l'emploi du temps de la semaine (EF-72), du lundi au vendredi (samedi et dimanche s'ils ont des cours), matin et après-midi. Changement de semaine par `?semaine=AAAA-MM-JJ`. La séance où l'élève peut signer (en cours, marqué présent à l'appel, signatures ouvertes) est entourée du liseré aurore. La page se recharge seule toutes les 30 s pendant la semaine en cours.
- Prévu : `layout.tsx` (navigation de l'espace), bouton « Scanner » quand le scan existera.

## Parcours
```
scan  ->  code à 6 chiffres  ->  écran vert  ->  signature (3 min)  ->  confirmation
```

## Règles
- Gros boutons, peu de saisie (EQ-01).
- Les écrans n'autorisent rien : chaque contrôle est refait sur le serveur.
