# app/mot-de-passe/

Remplacement du mot de passe temporaire. **Responsable :** Eric. **Exigences :** EF-41, EF-48, EF-60.

## Fichiers prévus
- `page.tsx` : nouveau mot de passe et confirmation. `actions.ts` : enregistrement.

## Règles
- Accessible à tout utilisateur connecté, quel que soit son rôle.
- Tant que `mustChangePassword` est vrai, toute autre page renvoie ici.
- Après le changement : mettre `mustChangePassword` à faux et renouveler la connexion, sinon le cookie garde l'ancienne valeur et l'utilisateur tourne en boucle.
- Ensuite, revenir à la page demandée au départ.
