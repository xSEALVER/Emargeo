# tests/unit/

**Responsable :** Kandyss (Eric pour ce qu'il écrit dans `lib/`). Sans base de données.

## Cas à couvrir
- Jeton : valable avant 90 s, refusé après, refusé s'il est modifié ou vient d'une autre séance (EF-11).
- Code : accepté pendant 60 s et 10 s de tolérance, refusé ensuite (EF-12).
- Signatures : avant le début, juste avant et juste après 15 minutes, après fermeture (EF-55).
- Absents : séance à venir, ouverte, terminée, présence retirée (EF-59).
- Identifiants : accents, majuscules, homonymes (EF-40).
