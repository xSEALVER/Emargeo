# Emargeo : personas

Document destiné au UI/UX designer. Il décrit **qui achète** Emargeo et **à qui s'adresse** chaque écran.
Source : [EXIGENCES.md](EXIGENCES.md). En cas de contradiction, EXIGENCES.md a raison.

## Vue d'ensemble

| Persona | Rôle dans l'application | Achète ? | Utilise ? | Appareil principal | Fréquence |
|---|---|---|---|---|---|
| Manon, directrice du centre | aucun | **Oui, décideuse** | Peu | Ordinateur | Ponctuelle |
| Alex, responsable administratif | SUPER_ADMIN | Prescripteur | Oui | Ordinateur | Hebdomadaire |
| Sophie, formatrice | FORMATEUR | Non | **Oui, tous les jours** | Ordinateur + vidéoprojecteur | Plusieurs fois par jour |
| Martin, formateur | FORMATEUR | Non | **Oui, tous les jours** | Ordinateur + vidéoprojecteur | Plusieurs fois par jour |
| Lucas, étudiant | ETUDIANT | Non | **Oui, à chaque cours** | Téléphone | Plusieurs fois par jour, quelques secondes |
| Lola, étudiant | ETUDIANT | Non | **Oui, à chaque cours** | Téléphone | Plusieurs fois par jour, quelques secondes |

## Qui achète

Emargeo est vendu à un **centre de formations artistiques qui regroupe plusieurs écoles** (Paris, Lyon et Lille...). On y enseigne la 2D, la 3D, la peinture, le dessin, la sculpture... L'acheteur n'est pas l'utilisateur principal : il paie pour que les formateurs et les étudiants l'utilisent sans friction.

### Manon, 48 ans : directrice du centre (acheteuse)

> « Je veux savoir qui était présent, dans toutes mes écoles, sans courir après des feuilles papier. »

- **Contexte :** Dirige un centre de plusieurs écoles. Rend des comptes sur l'assiduité des étudiants 
- **Objectifs :**
  - a un compte simple où elle peut faire ce qu'elle a besoin.
  - des présences fiables, difficiles à frauder (pas de signature pour un camarade absent) ;
  - une trace claire : qui a signé, à quelle heure (heure du serveur), qui a retiré une signature et pourquoi ;
  - un outil que les formateurs adoptent sans formation longue.
- **Frustrations :** feuilles d'émargement perdues, illisibles, signées après coup ; ressaisie manuelle ; chaque école fait à sa façon.
- **Critères d'achat :** fiabilité, preuve exportable (CSV), séparation entre écoles, et un outil qui ressemble à une école d'art : la signature d'artiste et le point bonus valorisent l'implication des élèves (EF-66 à EF-69).
- **Ce qu'elle voit de l'application :** Surtout la démo et les exports. Elle juge sur la première impression : l'écran de projection du formateur et le parcours étudiant sur téléphone.

**Implication UX :** La démo doit montrer en moins d'une minute le parcours complet (appel, QR projeté, scan, code, signature d'artiste en couleur, liste en direct), puis l'appréciation d'une signature par le formateur. C'est ce parcours qui vend.

## À qui on s'adresse

### Alex, 35 ans : responsable administratif du centre (SUPER_ADMIN)

> « Je mets en place les écoles et les comptes, ensuite je veux que ça tourne tout seul. »

- **Contexte :** gère la structure du centre. Voit toutes les écoles (EF-54).
- **Tâches :** créer les écoles, les formateurs et leur rattachement (EF-51), la liste des matières (EF-56), des comptes étudiants en choisissant l'école (EF-61).
- **Ne fait pas :** il ne signe pas et ne crée pas de séance (EF-54).
- **Frustrations :** saisir des listes longues, gérer les homonymes, distribuer des mots de passe.
- **Contexte d'usage :** bureau, ordinateur, sessions de saisie groupées en début d'année ou de période.

**Implications UX :**
- tableaux denses, filtrables par école, avec recherche (EQ-07) ;
- formulaires rapides à enchaîner ;
- le mot de passe temporaire est affiché **une seule fois** (EF-48) : l'écran doit le rendre évident (copie en un clic, avertissement clair).

### Sophie, 41 ans : formatrice (FORMATEUR)

> « J'ai quelque minutes en début de cours pour faire l'appel. C'est tout. Après, je veux enseigner. »

- **Contexte :** rattachée à une seule école celle de Paris, enseigne plusieurs matières à plusieurs classes (EF-52). Peut créer des classes et y inscrire des étudiants de son école (EF-57, EF-42).
- **Parcours clé, en début de cours :**
  1. ouvrir ou créer la séance (titre, matière, classe, début, fin : EF-10) ;
  2. projeter le QR code dès l'ouverture, avec 6 cases vides en dessous (EF-11) ;
  3. faire l'appel sur le même écran : glisser l'interrupteur de chaque élève présent, dont le camarade apparaît en bas de l'écran (EF-58, EF-71), puis cliquer sur « Afficher le code » : le code à 6 chiffres, qui change toutes les 35 s, remplit les cases (EF-12) ;
  4. suivre les signatures en direct (EF-13) ;
  5. fermer les signatures (EF-14), au plus tard 15 min après le début (EF-55) ;
  6. exporter en CSV (EF-15) ; si besoin, retirer une signature avec un motif (EF-45) ;
  7. plus tard, hors projection, parcourir les signatures d'artiste et apprécier les plus soignées : +1 point bonus pour l'élève (EF-68).
- **Contexte d'usage :** ordinateur branché au vidéoprojecteur, devant la classe, souvent debout. L'écran est **vu par toute la salle**.
- **Frustrations :** perdre du temps de cours, les étudiants qui « ne voient pas le code », gérer un étudiant bloqué, ne pas savoir qui manque.
- **Compétence numérique :** variable. Ne doit pas avoir besoin d'une formation.

**Implications UX :**
- appel en une seule liste à côté du QR code, un interrupteur à glisser par élève, avec un raccourci du type « tous présents » ;
- écran de projection lisible du fond de la salle : QR et code très grands, compte à rebours visible avant le changement de code ;
- liste en direct claire : qui a signé, qui manque ;
- actions sensibles (fermer, retirer une signature) protégées par une confirmation, motif obligatoire pour le retrait ;
- l'écran projeté ne doit afficher aucune donnée personnelle inutile ;
- camarades : un petit personnage par élève présent se promène en bas de l'écran pendant l'appel et la projection, avec seulement le prénom (EF-71) ;
- galerie des signatures sur un écran séparé, non projeté : un clic pour apprécier, un clic pour annuler, mention « réutilisée » visible.


### Martin, 35 ans : formatrice (FORMATEUR)

> « J'ai 3 minutes top chrono pour l'appel. Après, j'enseigner. »

- **Contexte :** rattachée à une seule école celle de Lille, enseigne plusieurs matières à plusieurs classes (EF-52). Peut créer des classes et y inscrire des étudiants de son école (EF-57, EF-42).
- **Parcours clé, en début de cours :**
  1. ouvrir ou créer la séance (titre, matière, classe, début, fin : EF-10) ;
  2. projeter le QR code dès l'ouverture, avec 6 cases vides en dessous (EF-11) ;
  3. faire l'appel sur le même écran : glisser l'interrupteur de chaque élève présent, dont le camarade apparaît en bas de l'écran (EF-58, EF-71), puis cliquer sur « Afficher le code » : le code à 6 chiffres, qui change toutes les 35 s, remplit les cases (EF-12) ;
  4. suivre les signatures en direct (EF-13) ;
  5. fermer les signatures (EF-14), au plus tard 15 min après le début (EF-55) ;
  6. exporter en CSV (EF-15) ; si besoin, retirer une signature avec un motif (EF-45) ;
  7. plus tard, hors projection, parcourir les signatures d'artiste et apprécier les plus soignées : +1 point bonus pour l'élève (EF-68).
- **Contexte d'usage :** ordinateur branché au vidéoprojecteur, devant la classe, souvent debout. L'écran est **vu par toute la salle**.
- **Frustrations :** perdre du temps de cours, les étudiants qui « ne voient pas le code », gérer un étudiant bloqué, ne pas savoir qui manque.
- **Compétence numérique :** variable. Ne doit pas avoir besoin d'une formation.

**Implications UX :**
- appel en une seule liste à côté du QR code, un interrupteur à glisser par élève, avec un raccourci du type « tous présents » ;
- écran de projection lisible du fond de la salle : QR et code très grands, compte à rebours visible avant le changement de code ;
- liste en direct claire : qui a signé, qui manque ;
- actions sensibles (fermer, retirer une signature) protégées par une confirmation, motif obligatoire pour le retrait ;
- l'écran projeté ne doit afficher aucune donnée personnelle inutile ;
- camarades : un petit personnage par élève présent se promène en bas de l'écran pendant l'appel et la projection, avec seulement le prénom (EF-71) ;
- galerie des signatures sur un écran séparé, non projeté : un clic pour apprécier, un clic pour annuler, mention « réutilisée » visible.


### Lucas, 20 ans : étudiant (ETUDIANT)

> « Je scanne, je tape le code, je dessine ma signature, je m'assois. Si j'ai le temps, je la soigne pour le point bonus. »

- **Contexte :** étudiant en école d'art (2D, 3D, peinture...), rattaché à une école, inscrit dans une ou plusieurs classes. Ne crée pas son compte : il le reçoit d'un formateur ou du super admin (EF-49). Doit changer son mot de passe temporaire à la première connexion (EF-60). Reste connecté longtemps (EF-41).
- **Parcours clé :**
  1. scanner le QR projeté avec son téléphone (EF-20) ;
  2. saisir le code à 6 chiffres affiché au tableau ;
  3. bon code : écran vert, puis signature (EF-21) ; mauvais code : écran rouge de refus et message « Ce code n'est pas le bon. Vérifie au tableau, ou va voir ton formateur. » (EF-22) ;
  4. dans les 3 minutes (EF-24, EF-25), dessiner sa signature d'artiste (5 couleurs, gomme, retour arrière : EF-66) ou, s'il est pressé, réutiliser sa dernière signature (EF-67) ;
  5. consulter plus tard son historique de présences et d'absences, ses signatures appréciées et son total de points bonus (EF-28, EF-69).
- **Contexte d'usage :** téléphone, en entrant dans la salle, parfois debout, parfois en mouvement, connexion réseau variable, en quelques secondes.
- **Frustrations :** un code qui change au moment où il le tape, un message d'erreur incompréhensible, devoir se reconnecter, ne pas savoir si sa signature est bien enregistrée.

**Implications UX :**
- mobile d'abord : gros boutons, peu de saisie (EQ-01), clavier numérique pour le code ;
- chaque refus a un message clair qui dit quoi faire (EF-29) : QR d'une autre séance, signatures fermées, trop tard, déjà signé, non inscrit (EF-43), marqué absent à l'appel (EF-58), trop d'essais (EF-23) ;
- confirmation finale nette : « Présence enregistrée » avec l'heure ;
- zone de signature large, signature vide refusée (EF-27) ;
- au-dessus de la zone, 5 ronds de couleur assez grands pour le doigt, la couleur choisie bien visible, une gomme, une flèche retour et « Effacer » (EF-66) ;
- bouton « Réutiliser ma signature » avec aperçu, et un rappel court : seul un nouveau dessin peut rapporter le point bonus (EF-67, EF-68).

## Anti-personas (hors cible)

- **Un étudiant qui s'inscrit seul :** pas d'inscription libre (EF-49).
- **Un formateur qui travaille pour plusieurs écoles :** un formateur reste dans une seule école (EF-52).
- **Un suivi des retards :** pas de statut « en retard ». Au-delà de 15 min, c'est une absence (EF-55).

## Principes de design qui en découlent

1. **L'étudiant a 10 secondes, pas plus.** Chaque écran étudiant a une seule action principale.
2. **Le formateur est devant sa classe.** L'écran projeté est pensé pour être lu de loin et pour ne rien exposer de gênant. Les signatures ne s'affichent que sur son écran à lui.
3. **Toujours dire pourquoi.** Chaque refus explique la cause et la prochaine action.
4. **La confiance vend.** Heure serveur, trace des retraits, export : l'acheteuse doit sentir que les données tiennent face à un contrôle.
5. **On est dans une école d'art.** La signature est un petit dessin, pas une formalité : on donne les outils pour la soigner, et le point bonus récompense l'effort.
