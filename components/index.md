# components/

Composants d'interface. Un composant utilisé par une seule page peut rester à côté d'elle.

| Dossier | Contenu | Responsable |
|---|---|---|
| [ui/](ui/index.md) | shadcn/ui | commun |
| [admin/](admin/index.md) | Super admin | Eric |
| [formateur/](formateur/index.md) | Formateur | Kandyss |
| [etudiant/](etudiant/index.md) | Étudiant | Eric |
| `keep-alive.tsx` | Reste connecté tant que le site est ouvert | Eric |
| `logout-button.tsx` | Bouton « Se déconnecter », pour tous les espaces | Eric |

Le logo est dans [Logo.tsx](Logo.tsx) (commun).

## Thème
- **Monochrome sur fond crème** `#FFF9EB`, texte `#1C1A17`, gris chauds pour le secondaire. Variables dans `app/globals.css` : utiliser `bg-background`, `text-foreground`, `text-muted-foreground`, `bg-card`, `border-border`, jamais de couleur en dur.
- **Ce sont les élèves qui apportent la couleur** : signatures d'artiste (EF-66) et camarades (EF-71). Exceptions fonctionnelles : vert du bon code (EF-21), rouge des refus et des erreurs (`destructive`).
- **Polices** : Inter pour le texte (lisible de loin sur l'écran projeté et sur téléphone), JetBrains Mono (`font-mono`) pour le logo, le code à 6 chiffres, les comptes à rebours et les identifiants `prenom.nom`. Installées en paquets npm, sans appel à Google Fonts.
- Contrastes vérifiés : texte 16,5:1, texte secondaire 6,8:1, bordure des champs 3,5:1.

## Règles
- Aucun accès à la base ni au secret HMAC.
- `"use client"` seulement si le composant est interactif (caméra, signature, direct).
