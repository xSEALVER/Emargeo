# app/etudiant/scan/

**Responsable :** Eric. **Exigences :** EF-20, EF-29, EF-43.

## Fichiers prévus
- `page.tsx` : caméra avec `@yudiel/react-qr-scanner`.

## Règles
- La caméra exige HTTPS, sauf sur `localhost` : un téléphone ne pourra pas scanner via `http://192.168.x.x`. À prévoir pour la démo.
- Prévoir un message si l'accès à la caméra est refusé.
- N'accepter que les QR codes d'Emargeo, ne jamais ouvrir une adresse inconnue.
- QR invalide ou d'une autre séance, étudiant non inscrit ou marqué absent à l'appel : message clair.
