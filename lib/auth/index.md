# lib/auth/

**Responsable :** Eric. **Exigences :** EF-01 à EF-03, EF-41, EF-43, EF-44, EF-60.

| Fichier | Rôle |
|---|---|
| `access.ts` | **Les contrôles à utiliser partout** : connecté, bon rôle |
| `seances.ts` | Propriétaire de la séance, inscrit à la classe |
| `auth.ts` | Configuration d'Auth.js |
| `duree.ts` | Déconnexion 15 minutes après avoir quitté le site |
| `credentials.ts` | Vérification de l'identifiant et du mot de passe ; blocage après 5 mots de passe faux d'affilée (**proposé**) |
| `retour.ts` | Adresse sûre où revenir après la connexion |

## Utilisation
Page ou Server Action :
```ts
const user = await requireRole("FORMATEUR");
```
Route API :
```ts
const { user, response } = await requireApiRole("FORMATEUR");
if (!user) return response;
```
Séance du formateur (EF-44) :
```ts
const seance = await findOwnedSession(sessionId, user.id);
if (!seance) notFound();
```
`user` contient `id`, `username`, `name`, `role` et `ecoleId`.

## Règles
- Toute page, action et route appelle ces contrôles. `proxy.ts` vérifie seulement qu'on est connecté, pas le rôle.
- Le cookie ne contient que l'identifiant de l'utilisateur. Le rôle et l'école sont relus en base à chaque requête.
- **Durée :** une page ouverte prolonge la connexion chaque minute (`components/keep-alive.tsx`). Site fermé ou téléphone verrouillé, elle expire au bout de 15 minutes.
- **Attention aux noms :** Auth.js a son propre type `Session` (la connexion), alors que `Session` désigne ici la séance de cours.
