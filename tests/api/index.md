# tests/api/

**Responsables :** Eric pour `/api/presences`, Kandyss pour le reste. Avec une base PostgreSQL de test.

## Cas à couvrir
- Non connecté et mauvais rôle refusés partout (EF-02, EF-03).
- Étudiant non inscrit : 403 (EF-43).
- Élève marqué absent à l'appel : signature refusée et statut inchangé; élève marqué présent : signature permise (EF-58).
- Formateur non propriétaire ou d'une autre école : refus (EF-32, EF-44). Écran projeté, appel et flux du code : `acces-seance.test.ts`.
- Compte bloqué après 5 mots de passe faux, puis débloqué par un admin (**proposé**, `auth.test.ts`).
- Mot de passe temporaire : le reste de l'application est bloqué jusqu'au changement (EF-60).
- Trop d'essais (EF-23), délai de 3 minutes dépassé (EF-24), signature vide ou trop lourde (EF-27, EQ-11).
- Deux signatures simultanées : une seule présence (EF-26).
- Appel : élève non marqué ou absent refusé, puis accepté après correction (EF-58, EF-63).
- Signature par le formateur : refusée sans motif, pour un élève absent ou après fermeture, et tracée (EF-65).
- Retrait, puis resignature, avec les traces (EF-45).
