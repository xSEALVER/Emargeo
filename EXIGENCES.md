Emargeo : exigences fonctionnelles

Tout changement passe par une Pull Request approuvée par l'équipe.
(EF = Exigence Fonctionnelle, EQ = Exigence de Qualité)
Stack

Next.js (App Router) et TypeScript, Tailwind CSS et shadcn/ui, PostgreSQL et Prisma, Auth.js, SSE, qrcode, @yudiel/react-qr-scanner, react-signature-canvas, Vitest et Playwright, Docker Compose (services app et db), GitHub Actions.

Répartition

Kandyss : schéma Prisma (avec antennes), côté formateur (sessions, QR rotatif, code à 6 chiffres, fermeture, suivi en direct, export CSV), lib/qr-token.ts et lib/session-code.ts, tests Vitest de ces parties.
Eric : connexion et rôles (Auth.js), Docker, CI, côté étudiant complet (écrans, scan, saisie du code, signature, historique), routes /api/presences/code et /api/presences, tests Playwright, mise en ligne.
Ordre : Kandyss livre le schéma mardi matin, puis Eric branche l'authentification dessus. Eric utilise de fausses versions de verifyToken et verifyCode jusqu'à la livraison des vraies.

Antennes

EF-30 Le centre a plusieurs antennes.
EF-31 Chaque session appartient à une antenne, chaque utilisateur est rattaché à une antenne.
EF-32 Un formateur ne voit que les sessions de son antenne.

Comptes et rôles (Kandyss)

EF-01 Un utilisateur a un rôle : FORMATEUR ou ETUDIANT.
EF-02 Sans connexion, aucune page ni route métier n'est accessible.
EF-03 Un étudiant n'accède pas aux fonctions formateur, et inversement.

Formateur (Kandyss)

EF-10 Le formateur crée une session avec un titre et une date.
EF-11 Il affiche le QR code de la session. Le jeton change toutes les 10 s et expire au bout de 90 s.
EF-12 Après l'appel, il affiche un code à 6 chiffres, qui change toutes les 60 s (10 s de tolérance).
EF-13 La liste des présences se met à jour en direct (SSE).
EF-14 Il ferme les signatures. Ensuite, plus aucune présence n'est enregistrée pour la session.
EF-15 Il exporte les présences en CSV.

Étudiant (écrans et API : Eric)

EF-20 L'étudiant scanne le QR code et arrive sur la page de saisie du code.
EF-21 Bon code : l'écran devient vert, puis la page de signature s'affiche.
EF-22 Mauvais code : un gif homer simpson qui recule dans des buissons s'affiche avec le message « Ce code n'est pas le bon. Vérifie au tableau, ou va voir ton formateur. »
EF-23 Au-delà de 5 essais par minute, les essais sont refusés.
EF-24 Après un code accepté, l'étudiant a 3 min pour signer.
EF-25 Il signe au doigt. L'heure enregistrée est celle du serveur.
EF-26 Une seule signature par étudiant et par session.
EF-27 Une signature vide est refusée.
EF-28 Il consulte l'historique de ses présences.
EF-29 QR expiré, signatures fermées ou déjà signé : un message clair l'explique.

Qualité et livraison

EQ-01 Les écrans étudiants sont utilisables sur téléphone, avec de gros boutons et peu de saisie.
EQ-02 docker compose up lance l'application et la base.
EQ-03 Vitest couvre les règles métier et l'API ; Playwright couvre le parcours complet.
EQ-04 La CI GitHub Actions lance les tests sur chaque Pull Request.
EQ-05 Une branche par fonctionnalité, une Pull Request relue par l'autre membre.
EQ-06 L'application ne garde aucun état nécessaire en mémoire, pour pouvoir lancer plusieurs instances (y compris la limite d'essais, stockée en base).
EQ-07 Les listes sont filtrées par antenne et les colonnes de recherche sont indexées.
EQ-09 Le jeton et le code sont calculés par signature (HMAC avec un secret en variable d'environnement), sans stockage : n'importe quelle instance les vérifie.
EQ-10 Les heures sont stockées en UTC et affichées en Europe/Paris.
EQ-11 La taille de l'image de signature est limitée.
EQ-08 Mise en ligne (bonus) : application sur Render, base sur Neon, offres gratuites.

Décisions prises

Connexion par identifiant prenom.nom et mot de passe (haché, jamais stocké en clair).
Inscription : un étudiant ne signe que les sessions auxquelles il est inscrit.
Propriété : une session appartient au formateur qui l'a créée.
Retrait : le formateur peut retirer une signature.

Exigences issues des décisions

EF-40 Identifiant unique de la forme prenom.nom (accents retirés, minuscules). En cas d'homonyme, ajouter un numéro (marie.dupont2).
EF-41 Mot de passe haché (bcrypt ou argon2). Sessions de connexion longues.
EF-42 Le formateur inscrit des étudiants à sa session (liste de son antenne).
EF-43 Un étudiant non inscrit à la session est refusé (403) au scan, au code et à la signature.
EF-44 Seul le formateur propriétaire voit, ferme, exporte et modifie sa session.
EF-45 Le formateur retire une signature avec un motif obligatoire. Le retrait est tracé (qui, quand, pourquoi) et l'étudiant peut resigner tant que la session est ouverte.
EF-46 Le formateur peut marquer un inscrit présent à la main, avec un motif (panne de téléphone, de Wi-Fi).

Création des comptes : comptes de démonstration générés au lancement, création d'un compte en direct pendant la démo, import CSV si le temps le permet.
E-mail : conservé dans le profil (unique), mais non utilisé pour se connecter.

EF-47 Au lancement de Docker, un jeu de données de démonstration crée 1 centre, 2 antennes, des formateurs, des étudiants, des inscriptions et des sessions.
EF-48 Le formateur crée un compte étudiant depuis un formulaire (nom, prénom, e-mail). L'identifiant prenom.nom est généré, un mot de passe temporaire est affiché une seule fois, et l'étudiant est rattaché à l'antenne du formateur.
EF-49 Il n'existe pas d'inscription libre : seul un formateur crée des comptes étudiants.
EF-50 (optionnel) Import CSV d'étudiants par le formateur.

Points encore ouverts

Aucun. Le contrat reste à valider à deux.

Règles pour l'IA

Une seule tâche à la fois, uniquement celle demandée.
Relire ces exigences et le contrat d'interface avant de coder.
Ne modifier que les fichiers de la partie en cours.
N'inventer aucun champ, route ou fonction : demander.
Une tâche n'est finie que si npm test et npx playwright test passent.
