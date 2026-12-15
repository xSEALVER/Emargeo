# app/formateur/seances/[sessionId]/

L'écran projeté et le pilotage d'une séance. **Responsable :** Kandyss. **Exigences :** EF-11 à EF-15, EF-44, EF-45, EF-59.

## Fichiers prévus
- `page.tsx` : QR code, code à 6 chiffres, liste des présents et des absents.
- `actions.ts` : fermer les signatures, retirer une présence.

## Déroulé
1. Le QR code et le code à 6 chiffres sont affichés ensemble, sans appel manuel (EF-12).
2. Le QR code change toutes les 10 s (EF-11), le code toutes les 60 s (EF-12).
3. La liste se met à jour par SSE (EF-13), via [app/api/sessions/](../../../api/sessions/index.md).
4. Le formateur ferme les signatures (EF-14) et exporte le CSV (EF-15).

## Règles
- Le secret HMAC ne quitte jamais le serveur : le navigateur reçoit un jeton et un code déjà calculés.
- Le motif est obligatoire pour retirer une présence, et le retrait est tracé (EF-45).
- Aucun bouton « marquer présent » (EF-58).
- L'écran est projeté : ne pas y afficher les signatures ni les e-mails.
