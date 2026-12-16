# app/formateur/seances/[sessionId]/

L'écran projeté et le pilotage d'une séance. **Responsable :** Kandyss. **Exigences :** EF-11 à EF-15, EF-44, EF-45, EF-58, EF-59, EF-63 à EF-65, EF-68, EF-71.

## Fichiers prévus
- `page.tsx` : l'écran projeté. QR code, 6 cases pour le code (vides jusqu'à « Afficher le code »), liste d'appel avec un interrupteur par élève, camarades en bas.
- `signatures/page.tsx` (**proposé**) : écran non projeté qui montre les signatures de la séance, pour les apprécier (EF-68).
- `actions.ts` : enregistrer et corriger l'appel, fermer les signatures, retirer une présence, signer à la place d'un élève, apprécier une signature ou annuler l'appréciation.

## Déroulé
1. Dès l'ouverture de la séance, l'écran projeté affiche le QR code de la séance avec, en dessous, 6 cases vides, et à côté la liste d'appel (EF-11, EF-12, EF-58).
2. Le formateur fait glisser vers la droite l'interrupteur de chaque élève présent (vers la gauche pour absent), ou utilise « tous présents ». Chaque glissement est enregistré tout de suite, sans bouton de validation. Le camarade de l'élève apparaît aussitôt et se promène en bas de l'écran ; ramené à gauche, il disparaît. La classe le voit en direct (EF-71, voir [components/formateur/camarades/](../../../../components/formateur/camarades/index.md)).
2 bis. Quand il a fini, le formateur clique sur « Afficher le code » (actif dès qu'un élève est présent). Les élèves non glissés sont enregistrés absents, et le code à 6 chiffres remplit les cases et change toutes les 35 s, avec un compte à rebours (EF-12). Le formateur peut encore corriger l'appel ensuite (EF-63).
3. Le QR code reste identique pendant toute la séance (EF-11). Le code change toutes les 35 s par contre (EF-12).
4. Seuls les élèves marqués présents à l'appel peuvent scanner, saisir le bon code et signer. Un élève marqué absent reste absent, même s'il reçoit le QR code et le code d'un de ses camarades. La liste se met à jour par SSE (Server-Sent Events) (EF-13), via [app/api/sessions/](../../../api/sessions/index.md).
5. Le formateur ferme les signatures (EF-14) et exporte le CSV (EF-15).
6. Hors projection, il parcourt les signatures d'artiste et apprécie les plus soignées : 1 point bonus par signature appréciée (EF-68).

## Règles
- Le secret HMAC ne quitte jamais le serveur : le navigateur reçoit un jeton et un code déjà calculés.
- Le motif est obligatoire pour retirer une présence, et le retrait est tracé (EF-45).
- L'appel se fait pendant que le QR code est déjà projeté. Un élève pas encore marqué reçoit `APPEL_NON_FAIT` s'il scanne trop tôt.
- Liste d'appel projetée : nom de l'élève et interrupteur seulement, rien d'autre.
- Signer à la place d'un élève : motif obligatoire, élève marqué présent, signatures ouvertes (EF-65).
- L'écran est projeté : ne pas y afficher les signatures ni les e-mails. Les signatures ne s'affichent que sur `signatures/`.
- Appréciation (EF-68) : seulement une signature dessinée pendant la séance. Bouton désactivé, avec la raison, pour une signature réutilisée, faite par le formateur ou retirée. Annulable. Possible après la fermeture.
