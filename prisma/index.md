# prisma/

**Responsable :** Kandyss. **Exigences :** EF-30, EF-31, EF-47, EF-67, EF-68, EQ-07, EQ-10.

## Contenu prévu
- [schema.prisma](schema.prisma) : schéma de la base.
- `migrations/` : générées par Prisma, jamais modifiées une fois partagées.
- `seed.ts` : données de démonstration (EF-47).

## Règles
- Tout changement de schéma est validé à deux : l'autre partie en dépend.
- `Session.ecoleId` répète l'école de la classe : le remplir depuis la classe, jamais depuis un formulaire.
- Le seed peut être relancé sans créer de doublons, puisqu'il s'exécute au lancement de Docker. Les séances de démo précédentes restent en base afin que leurs URL continuent de fonctionner après un redémarrage.
- Le seed crée des séances proches de l'heure de lancement : on ne peut signer que pendant 15 minutes, une date fixe rendrait la démo impossible.
- Le seed crée des matières artistiques (2D, 3D, peinture, dessin, sculpture), et quelques présences passées, dont des signatures appréciées, pour montrer les points bonus dans la démo.

## Signature d'artiste
Validé à deux, présent dès la migration `init` :
- `Presence.reused Boolean @default(false)` : signature reprise d'une séance précédente (EF-67).
- `Presence.appreciatedAt DateTime?` : vide = non appréciée ; rempli = 1 point bonus (EF-68).
- Aucun total stocké : les points sont comptés à la demande.

## Blocage de la connexion (proposé, à valider à deux)
- `User.failedLogins Int @default(0)` : mots de passe faux d'affilée. À 5, le compte est bloqué jusqu'au déblocage par le super admin (remise à 0).
- Le seed remet les comptes de démo à 0 : un compte de démo bloqué est débloqué au prochain lancement.

## Comptes de démonstration
Mot de passe de tous les comptes : `demo1234`.

| Identifiant | Rôle | École |
|---|---|---|
| `alex.durand` | SUPER_ADMIN | aucune |
| `sophie.bernard` | FORMATEUR | Paris (Illustration 1, Animation 3D 2) |
| `martin.leroy` | FORMATEUR | Lille (Peinture 1) |
| `lucas.moreau`, `lola.petit`, `hugo.lambert`, `ines.garcia`, `maya.ben`, `sacha.martin`, `lea.dubois` | ETUDIANT | Paris, Illustration 1 (Lucas aussi en Animation 3D 2) |
| `nina.roux` | ETUDIANT | Paris, Illustration 1, mot de passe temporaire (EF-60) |
| `theo.fournier`, `jade.mercier` | ETUDIANT | Paris, Illustration 1 et Animation 3D 2 |
| `emma.blanc`, `noah.faure`, `chloe.girard` | ETUDIANT | Lille, Peinture 1 |

Séances, avec des identifiants lisibles (`sophie-bernard-illustration-1-dessin-2026-12-17-matin`) : une en cours par formateur (pour Sophie, « Into the Spider-Verse — croquis », Illustration 1 et ses 10 élèves, pour montrer les camarades), qui démarre au lancement et reste ouverte aux signatures 15 minutes ; trois d'hier et « Révisions » d'avant-hier après-midi (Sophie, Illustration 1), fermées, avec appel, présences, une signature réutilisée, une signature faite par le formateur et des signatures appréciées ; dans une séance fermée, tout inscrit sans état prévu est enregistré absent, donc aucun élève n'y reste « pas encore marqué » ; une demain à 9 h. Les séances de démo déjà créées restent en base pour préserver leurs liens ; les séances en cours et à venir définies par le seed repartent de zéro à chaque lancement où leur identifiant est identique.

Le hachage utilise `bcryptjs` dans le seed, en attendant `lib/password.ts` (Eric).
