# tests/e2e/

**Responsable :** Eric. **Exigences :** EQ-01, EQ-03.

## Parcours à couvrir
1. Le formateur crée une séance et l'affiche. Fait : connexion, accueil « Mes séances », création d'une séance du jour, ouverture de l'écran projeté (`formateur.spec.ts`).
2. L'étudiant, sur un écran de téléphone, scanne, saisit le code et signe.
3. Le formateur voit la présence arriver en direct, ferme les signatures et exporte.
4. Cas de refus : mauvais code, signatures fermées.
5. Sécurité (`securite.spec.ts`) : en-têtes HTTP, compte bloqué après 5 mots de passe faux.

## À savoir
- La caméra est difficile à simuler : ouvrir directement l'adresse contenue dans le QR code.
