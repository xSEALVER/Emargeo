# Emargeo : exigences fonctionnelles

Tout changement passe par une Pull Request approuvée par l'équipe.

Rendu : jeudi 17 décembre 2026, 13 h.

## Contexte
Un centre de formations artistiques regroupe plusieurs écoles (Paris, Lyon, Lille...). On y enseigne des matières artistiques (2D, 3D, peinture, dessin, sculpture...). Une classe compte au plus 10 élèves et suit plusieurs matières, avec un formateur différent selon la matière. Une **séance** est un cours d'une matière, pour une classe, à une date et une heure données.

Vocabulaire : « séance » = le cours ; « connexion » = l'identification d'un utilisateur. Dans le code, la séance s'appelle `Session`.

## Stack
Next.js (App Router) et TypeScript, Tailwind CSS et shadcn/ui, PostgreSQL et Prisma, Auth.js, SSE, `qrcode`, `@yudiel/react-qr-scanner`, `react-signature-canvas`, Vitest et Playwright, Docker Compose (services `app` et `db`), GitHub Actions.

## Répartition
- **Kandyss** : schéma Prisma, côté formateur (séances, classes, inscriptions, comptes étudiants, appel, QR code, code à 6 chiffres, fermeture, suivi en direct, retrait d'une présence, appréciation des signatures et point bonus, camarades animés, limite de 10 élèves par classe, export CSV), `lib/qr-token.ts` et `lib/session-code.ts`, tests Vitest de ces parties.
- **Eric** : connexion et rôles (Auth.js), écrans du super admin (écoles, formateurs, étudiants, matières), changement du mot de passe temporaire, génération des identifiants et hachage, Docker, CI, côté étudiant complet (écrans, scan, saisie du code, signature d'artiste avec ses outils de dessin et la réutilisation, historique avec les points bonus), routes `/api/presences/code` et `/api/presences`, tests Playwright, mise en ligne.
- **Ordre** : Kandyss livre le schéma mardi matin, puis Eric branche l'authentification dessus. Eric utilise de fausses versions de `verifyToken` et `verifyCode` jusqu'à la livraison des vraies.

## Écoles
- **EF-30** Le centre a plusieurs écoles.
- **EF-31** Chaque classe et chaque séance appartiennent à une école. Un formateur ou un étudiant est rattaché à une seule école ; le super admin à aucune.
- **EF-32** Un formateur ne voit que les classes et les étudiants de son école.

## Comptes et rôles (Eric)
- **EF-01** Un utilisateur a un rôle : SUPER_ADMIN, FORMATEUR ou ETUDIANT.
- **EF-02** Sans connexion, aucune page ni route métier n'est accessible.
- **EF-03** Un étudiant n'accède pas aux fonctions formateur, et inversement.
- **EF-51** Le super admin crée, modifie et rattache les formateurs à une école. Le formateur ne choisit pas son école.
- **EF-54** Le super admin voit toutes les écoles. Il ne signe pas et ne crée pas de séance.
- **EF-56** Le super admin gère la liste des matières (2D, 3D, peinture, dessin, sculpture...).

## Formateur (Kandyss)
- **EF-10** Le formateur crée une séance avec un titre, une matière, une classe de son école, un début et une fin.
- **EF-11** Dès l'ouverture de la séance, il projette le QR code de la séance, pendant qu'il fait l'appel. Le jeton reste identique pendant toute la séance et n'est valable que pour cette séance lorsque les signatures sont ouvertes.
- **EF-12** Sous le QR code, 6 cases restent vides pendant l'appel. Quand il a fini l'appel, le formateur clique sur « Afficher le code » : les élèves qu'il n'a pas glissés sont enregistrés absents, et le code à 6 chiffres apparaît dans les cases. Le code change toutes les 35 s (10 s de tolérance).
- **EF-13** La liste des présences se met à jour en direct (SSE).
- **EF-14** Il ferme les signatures. Ensuite, plus aucune présence n'est enregistrée pour la séance.
- **EF-15** Il exporte les présences en CSV.
- **EF-52** Un formateur reste dans une seule école, mais enseigne à plusieurs classes et plusieurs matières.
- **EF-53** Une classe peut avoir plusieurs formateurs (un par matière). Chaque séance appartient à une classe.
- **EF-57** Tout formateur d'une école crée des classes dans son école et y inscrit des étudiants de son école.
- **EF-70** Une classe compte au plus 10 élèves inscrits. Moins, c'est possible ; l'inscription d'un 11e élève est refusée avec un message clair (formulaire et import CSV d'EF-50).
- **EF-71** Camarades : sur l'écran projeté, chaque élève marqué présent fait apparaître un petit personnage qui se promène de gauche à droite en bas de l'écran, avec son prénom au-dessus de la tête (étiquette arrondie, fond blanc, texte noir). Un élève remis en absent fait disparaître le sien. Comme l'appel se fait sur l'écran projeté, la classe voit les personnages apparaître et disparaître en direct. Le personnage d'un élève change à chaque séance, reste le même pendant la séance, et deux élèves d'une même séance n'ont jamais le même.

## Présences (Kandyss pour les règles, Eric pour l'API de signature)
- **EF-55** On peut signer à partir du début de la séance et jusqu'à 15 minutes après, ou jusqu'à la fermeture par le formateur si elle arrive avant. Au-delà, la signature est refusée et l'étudiant est absent. Aucun statut « en retard » n'existe.
- **EF-58** Le formateur fait l'appel sur l'écran projeté, à côté du QR code : une liste des élèves avec un interrupteur par élève, qu'il fait glisser vers la droite pour le marquer présent (vers la gauche pour absent), et un raccourci « tous présents ». Seuls les élèves marqués présents peuvent scanner, saisir le bon code et signer. Un élève marqué absent reste absent : sa signature ne peut pas changer son statut.
- **EF-59** Un inscrit à la classe sans présence est absent. Aucune ligne `Presence` n'est créée pour les absents. L'appel est enregistré à part, dans la table `Appel`.
- **EF-63** Le formateur peut corriger l'appel tant que les signatures sont ouvertes. Un élève arrivé après l'appel, mais dans les 15 minutes, peut signer une fois marqué présent.
- **EF-64** Il y a deux séances par jour, donc deux signatures : le matin (9 h à 13 h) et l'après-midi (14 h à 17 h 45). Un élève arrivé plus de 15 minutes après le début (après 9 h 15 ou 14 h 15) est absent pour cette demi-journée seulement. Il ne peut rejoindre le cours qu'à la pause (10 h 30 ou 15 h 30), sans pouvoir signer. Un absent du matin peut signer normalement l'après-midi.
- **EF-65** Si un élève marqué présent ne peut pas signer (téléphone en panne par exemple), le formateur propriétaire signe à sa place, avec un motif obligatoire. Aucun code n'est demandé, mais les signatures doivent être ouvertes. L'action est tracée (qui, quand, pourquoi).

## Étudiant (écrans et API : Eric)
- **EF-20** L'étudiant scanne le QR code et arrive sur la page de saisie du code.
- **EF-21** Bon code : l'écran devient vert, puis la page de signature s'affiche.
- **EF-22** Mauvais code : une animation originale de refus s'affiche (thème à choisir avec Eric) avec le message « Ce code n'est pas le bon. Vérifie au tableau, ou va voir ton formateur. »
- **EF-23** Au-delà de 5 essais par minute, les essais sont refusés.
- **EF-24** Après un code accepté, l'étudiant a 3 min pour signer.
- **EF-25** Il signe au doigt, avec les outils de dessin d'EF-66, ou réutilise sa signature (EF-67). L'heure enregistrée est celle du serveur.
- **EF-26** Une seule signature par étudiant et par séance.
- **EF-27** Une signature vide est refusée.
- **EF-62** Une fois la signature enregistrée, un écran de confirmation affiche « Ta présence est enregistrée. Tu peux suivre ton cours. »
- **EF-28** Il consulte l'historique de ses présences et absences.
- **EF-72** Sur son accueil, l'étudiant voit l'emploi du temps de la semaine : les séances de ses classes, matin et après-midi, avec la matière, le formateur et son état (présence, absence, en cours, à venir). Il peut changer de semaine.
- **EF-29** QR invalide ou d'une autre séance, signatures fermées, trop tard ou déjà signé : un message clair l'explique.

## Signature d'artiste (écran étudiant : Eric ; appréciation : Kandyss)
Les étudiants sont en formation artistique : la signature est une signature d'artiste, pas un simple paraphe.
- **EF-66** Au-dessus de la zone de signature, 5 ronds de couleur : un appui choisit la couleur du trait (noir par défaut). L'écran propose aussi une gomme et une flèche retour qui annule le dernier trait. La zone invite l'étudiant à dessiner sa signature d'artiste.
- **EF-67** Un étudiant qui a déjà signé une séance peut réutiliser sa dernière signature en un appui, au lieu de dessiner. Le serveur reprend lui-même cette image : la dernière dessinée par l'étudiant, jamais une signature faite par le formateur (EF-65). La présence est marquée « réutilisée ».
- **EF-68** Le formateur propriétaire voit les signatures de sa séance sur un écran non projeté et peut en apprécier une : l'élève gagne 1 point bonus, qui montre qu'il est appliqué. Seule une signature dessinée pendant la séance peut être appréciée, donc ni une signature réutilisée, ni une signature faite par le formateur (EF-65), ni une présence retirée. Le formateur peut annuler son appréciation. Le retrait de la présence (EF-45) retire aussi le point.
- **EF-69** L'étudiant voit dans son historique les séances où sa signature a été appréciée, et son total de points bonus. L'export CSV (EF-15) indique pour chaque élève si sa signature est réutilisée et si elle est appréciée.

## Qualité et livraison
- **EQ-01** Les écrans étudiants sont utilisables sur téléphone, avec de gros boutons et peu de saisie.
- **EQ-02** `docker compose up` lance l'application et la base.
- **EQ-03** Vitest couvre les règles métier et l'API ; Playwright couvre le parcours complet.
- **EQ-04** La CI GitHub Actions lance les tests sur chaque Pull Request.
- **EQ-05** Une branche par fonctionnalité, une Pull Request relue par l'autre membre.
- **EQ-06** L'application ne garde aucun état nécessaire en mémoire, pour pouvoir lancer plusieurs instances (y compris la limite d'essais, stockée en base).
- **EQ-07** Les listes sont filtrées par école et les colonnes de recherche sont indexées.
- **EQ-08** Mise en ligne (bonus) : application sur Render, base sur Neon, offres gratuites.
- **EQ-09** Le jeton et le code sont calculés par signature (HMAC avec un secret en variable d'environnement), sans stockage : n'importe quelle instance les vérifie.
- **EQ-10** Les heures sont stockées en UTC et affichées en Europe/Paris.
- **EQ-11** La taille de l'image de signature est limitée.

## Décisions prises
1. **Connexion** par identifiant `prenom.nom` et mot de passe (haché, jamais stocké en clair).
2. **Inscription** : un étudiant ne signe que les séances de ses classes.
3. **Propriété** : une séance appartient au formateur qui l'a créée.
4. **Retrait** : le formateur peut retirer une signature.
5. **Comptes** : comptes de démonstration au lancement, création d'un compte en direct pendant la démo, import CSV si le temps le permet.
6. **E-mail** : conservé dans le profil (unique), mais non utilisé pour se connecter.
7. **Retard** : au-delà de 15 minutes après le début, c'est une absence. Pas de statut « en retard ». L'élève revient à la pause, mais reste absent pour la séance.
8. **Panne de téléphone** : le formateur peut signer à la place d'un élève présent, avec un motif.
9. **Signature d'artiste** : couleurs, gomme et retour arrière pour dessiner. Réutiliser sa signature reste possible pour aller vite, mais seul un nouveau dessin peut être apprécié par le formateur et rapporter 1 point bonus. C'est ce qui pousse les élèves à dessiner.
10. **Camarades** : un petit personnage par élève présent se promène en bas de l'écran du formateur, pendant l'appel et sur l'écran du QR code. Au moins 15 personnages, pour des classes de 10 élèves au plus.

## Exigences issues des décisions
- **EF-40** Identifiant unique de la forme `prenom.nom` (accents retirés, minuscules). En cas d'homonyme, ajouter un numéro (`marie.dupont2`).
- **EF-41** Mot de passe haché (bcrypt ou argon2). L'utilisateur reste connecté tant que le site est ouvert, et il est déconnecté 15 minutes après l'avoir quitté. Un mot de passe choisi par l'utilisateur contient au moins 8 caractères, dont un caractère spécial.
- **EF-42** Le formateur inscrit des étudiants de son école dans une classe.
- **EF-43** Un étudiant non inscrit à la classe de la séance est refusé (403) au scan, au code et à la signature.
- **EF-44** Seul le formateur propriétaire voit, ferme, exporte et modifie sa séance.
- **EF-45** Le formateur retire une signature avec un motif obligatoire. Le retrait est tracé (qui, quand, pourquoi) et l'étudiant peut resigner tant que les signatures sont ouvertes.
- **EF-47** Au lancement de Docker, un jeu de données de démonstration crée 1 centre, 2 écoles, des matières, des formateurs, des classes, des étudiants, des inscriptions et des séances.
- **EF-48** Le formateur crée un compte étudiant depuis un formulaire (nom, prénom, e-mail). L'identifiant `prenom.nom` est généré, un mot de passe temporaire est affiché une seule fois, et l'étudiant est rattaché à l'école du formateur.
- **EF-49** Il n'existe pas d'inscription libre : seuls un formateur ou le super admin créent des comptes étudiants.
- **EF-60** Un utilisateur qui a un mot de passe temporaire doit le changer à sa première connexion, avant d'accéder au reste de l'application.
- **EF-61** Le super admin crée des comptes étudiants depuis un écran dédié, en choisissant l'école de l'étudiant.
- **EF-50** (optionnel) Import CSV d'étudiants par le formateur.

## Points encore ouverts
Aucun. Le contrat reste à valider à deux.

## Règles pour l'IA
- Une seule tâche à la fois, uniquement celle demandée.
- Relire ces exigences et le contrat d'interface avant de coder.
- Ne modifier que les fichiers de la partie en cours.
- N'inventer aucun champ, route ou fonction : demander.