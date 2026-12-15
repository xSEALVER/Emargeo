# components/

Composants d'interface. Un composant utilisé par une seule page peut rester à côté d'elle.

| Dossier | Contenu | Responsable |
|---|---|---|
| [ui/](ui/index.md) | shadcn/ui | commun |
| [admin/](admin/index.md) | Super admin | Eric |
| [formateur/](formateur/index.md) | Formateur | Kandyss |
| [etudiant/](etudiant/index.md) | Étudiant | Eric |

## Règles
- Aucun accès à la base ni au secret HMAC.
- `"use client"` seulement si le composant est interactif (caméra, signature, direct).
