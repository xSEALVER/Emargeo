# Emargeo : index du projet

## À faire avant toute tâche, dans cet ordre
1. **Lire [EXIGENCES.md](EXIGENCES.md) en premier**, avant d'ouvrir un dossier. En cas de contradiction avec un index, c'est EXIGENCES.md qui a raison.
2. **Relire les « Règles pour l'IA »**, à la fin de EXIGENCES.md, avant d'écrire du code. À chaque tâche, pas une seule fois.
3. Lire le contrat d'interface, décrit dans [docs/](docs/index.md).
4. Repérer le dossier concerné dans la carte ci-dessous et lire son `index.md`, puis seulement ensuite ses fichiers.

**Proposé** signale un nom (route, fichier) absent de EXIGENCES.md. Il doit être validé avant d'être codé.

## Carte des dossiers
| Dossier | Contenu | Responsable |
|---|---|---|
| [app/](app/index.md) | Pages et routes API (Next.js App Router) | selon le sous-dossier |
| [app/connexion/](app/connexion/index.md) | Page de connexion | Eric |
| [app/admin/](app/admin/index.md) | Super admin : écoles, formateurs, étudiants, matières | Eric |
| [app/mot-de-passe/](app/mot-de-passe/index.md) | Changement du mot de passe temporaire | Eric |
| [app/formateur/](app/formateur/index.md) | Séances, classes, comptes étudiants | Kandyss |
| [app/etudiant/](app/etudiant/index.md) | Scan, code, signature d'artiste, historique et points bonus | Eric |
| [app/api/](app/api/index.md) | Routes HTTP | selon la route |
| [components/](components/index.md) | Composants d'interface | selon le sous-dossier |
| [lib/](lib/index.md) | Logique métier, sécurité, accès à la base | selon le fichier |
| [public/camarades/](components/formateur/camarades/index.md) | Images des personnages (camarades) | Kandyss |
| [prisma/](prisma/index.md) | Schéma, migrations, données de démonstration | Kandyss |
| [tests/](tests/index.md) | Vitest et Playwright | selon la partie testée |
| [scripts/](scripts/index.md) | Vidéo de démonstration du parcours élève (`npm run video`), rangée dans `public/video/` | Kandyss |
| [.github/workflows/](.github/workflows/index.md) | CI | Eric |
| [docs/](docs/index.md) | Contrat d'interface | à deux |

## Principe
```
page ou route (app/)  ->  service (lib/services/)  ->  base (Prisma)
                               |
                               +->  règles pures (lib/rules/), jeton et code (lib/)
```
- `app/` reste mince : vérifier l'accès, appeler un service, afficher ou répondre.
- Seuls `lib/services/` et `lib/auth/` interrogent la base (et le seed, dans `prisma/`).
- Les formulaires formateur et admin passent par des Server Actions (`actions.ts` à côté de la page). Les routes API sont réservées à l'étudiant, au direct, à l'export et à Auth.js.

## Où aller selon la tâche
| Je travaille sur... | Dossiers à lire |
|---|---|
| Connexion, rôles, droits | `lib/auth/`, `app/connexion/`, `app/mot-de-passe/` |
| QR code, code à 6 chiffres | `lib/`, `app/formateur/seances/` |
| Scan, code, signature | `app/etudiant/seances/`, `app/api/presences/`, `lib/rules/` |
| Suivi en direct, export CSV | `app/api/sessions/` |
| Fermeture, retrait d'une présence | `app/formateur/seances/`, `lib/services/` |
| Classes, inscriptions, comptes étudiants | `app/formateur/classes/`, `app/formateur/etudiants/`, `app/admin/etudiants/` |
| Base de données, démonstration | `prisma/` |
| Signature d'artiste (couleurs, gomme, réutiliser) | `app/etudiant/seances/`, `components/etudiant/`, `app/api/presences/` |
| Camarades animés, limite de 10 élèves | `components/formateur/camarades/`, `app/formateur/classes/`, `lib/rules/` |
| Appréciation et points bonus | `app/formateur/seances/[sessionId]/`, `lib/services/presences.ts`, `lib/rules/` |

## Fichiers à la racine
Démarrage et commandes : voir [README.md](README.md).

| Fichier | Rôle | Exigence |
|---|---|---|
| `Dockerfile`, `docker-compose.yml`, `docker-entrypoint.sh` | Services `app` et `db`, migrations et seed au démarrage | EQ-02 |
| `.env.example` | Noms des variables, sans valeur secrète | EQ-09 |
| `package.json`, configurations Next.js, ESLint, Vitest, Playwright | Outillage | EQ-03 |
| `components.json` | Configuration de shadcn/ui | |
| `proxy.ts` (ancien `middleware.ts`) | Première barrière pour les visiteurs non connectés | EF-02 |

## Décisions prises
- **Appel glissant, QR déjà projeté** (EF-58, EF-12) : le QR code est projeté dès l'ouverture de la séance, avec 6 cases vides en dessous. Le code n'apparaît dans les cases qu'après l'appel, quand le formateur clique sur « Afficher le code ». À côté du QR, le formateur fait glisser vers la droite l'interrupteur de chaque élève présent, et son camarade apparaît en bas de l'écran (EF-71). Seuls les élèves marqués présents peuvent signer; un scan ne peut pas transformer un absent en présent. Le QR reste identique pendant la séance; le code change toutes les 35 s.
- **Deux séances par jour** (EF-64) : matin (9 h à 13 h) et après-midi (14 h à 17 h 45), avec une signature chacune. Après 15 minutes, l'élève est absent pour cette demi-journée seulement.
- **Panne de téléphone** (EF-65) : le formateur peut signer à la place d'un élève présent, avec un motif.
- **Mot de passe temporaire** (EF-60) : changement obligatoire à la première connexion, dans [app/mot-de-passe/](app/mot-de-passe/index.md).
- **Super admin** (EF-61) : il crée aussi des comptes étudiants, dans [app/admin/etudiants/](app/admin/etudiants/index.md).
- **Identifiants et hachage** : écrits par Eric, utilisés par les deux.
- **Signature d'artiste** (EF-66 à EF-69) : le centre forme aux arts (2D, 3D, peinture...). L'élève dessine sa signature avec 5 couleurs, une gomme et un retour arrière, ou réutilise la précédente. Le formateur apprécie les nouveaux dessins : +1 point bonus. Écran étudiant : Eric. Appréciation, schéma, CSV : Kandyss.
- **Camarades** (EF-70, EF-71) : au plus 10 élèves par classe. Chaque élève présent fait apparaître un personnage qui se promène en bas de l'écran du formateur, pendant l'appel et sur l'écran du QR code. Images dans `public/camarades/`, description dans [components/formateur/camarades/](components/formateur/camarades/index.md).
