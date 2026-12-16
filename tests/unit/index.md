# tests/unit/

**Responsable :** Kandyss (Eric pour ce qu'il écrit dans `lib/`). Sans base de données.

## Cas à couvrir
- Jeton : identique et accepté pendant toute la période de signature de la séance; refusé après fermeture, hors de cette période, s'il est modifié ou vient d'une autre séance (EF-11).
- Code : accepté pendant sa période de 35 s et les 10 s de tolérance, refusé ensuite (EF-12).
- Signatures : avant le début, juste avant et juste après 15 minutes, après fermeture (EF-55).
- Présences : un élève marqué absent à l'appel ne peut pas signer ni devenir présent; un élève marqué présent peut signer (EF-58).
- Absents : séance à venir, ouverte, terminée, présence retirée (EF-59).
- Identifiants : accents, majuscules, homonymes (EF-40).
- Classe : 10 élèves acceptés, le 11e refusé (EF-70).
- Camarades : même personnage pour un élève pendant toute la séance, deux élèves jamais le même, tirage différent d'une séance à l'autre (EF-71).
- Appréciation : acceptée pour une signature dessinée; refusée si réutilisée, faite par le formateur ou retirée (EF-68).
- Points bonus : total des présences appréciées, une présence retirée ne compte plus (EF-69).
