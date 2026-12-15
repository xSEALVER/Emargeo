# lib/auth/

**Responsable :** Eric. **Exigences :** EF-01 à EF-03, EF-41, EF-43, EF-44, EF-60.

## Contenu prévu
- Configuration d'Auth.js : identifiant et mot de passe, cookie longue durée, rôle et école dans la connexion.
- Contrôles réutilisables : connecté, bon rôle, propriétaire de la séance, inscrit à la classe.
- Renvoi vers `/mot-de-passe` tant que le mot de passe est temporaire (EF-60).

## Règles
- Toute page, action et route passe par ces contrôles : ne pas les réécrire ailleurs.
- **Attention aux noms :** Auth.js a son propre type `Session` (la connexion), alors que `Session` désigne ici la séance de cours. Renommer celui d'Auth.js à l'import.
- Avec un identifiant et un mot de passe, Auth.js garde la connexion dans un cookie signé (JWT), pas en base : un changement d'école ou de rôle n'est visible qu'à la reconnexion, sauf si on relit l'utilisateur en base.
