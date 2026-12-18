# Emargeo

Émargement électronique

Avant de coder, lire [INDEX.md](INDEX.md).

## Installation
Il faut Node.js 22 ou plus et Docker Desktop.

```
cp .env.example .env
npm install
```

## Développer
La base tourne dans Docker, Next.js sur le PC :

```
docker compose up -d db
npx prisma migrate dev
npm run dev
```

L'application est sur http://localhost:3000.

## Tout lancer dans Docker
```
docker compose up --build
```

Au démarrage, `app` attend la base, applique les migrations de `prisma/migrations/`, lance `prisma/seed.ts` s'il existe, puis démarre Next.js.

`npm run dev` et le service `app` utilisent tous deux le port 3000 : ne pas les lancer en même temps.

## Vérifier avant une Pull Request
```
npm run lint
npm run typecheck
npm test
npx playwright install chromium   # la première fois seulement
npx playwright test
```

Les tests ont besoin de la base (`docker compose up -d db`). Ils utilisent `emargeo_test`, créée automatiquement : vos données ne sont jamais touchées. Playwright construit l'application et la lance sur le port 3100.

## Vidéo de démonstration
Avec `docker compose up` lancé :

```
npm run video
```

Enregistre le parcours élève (appel, scan du QR code, code, signature d'artiste) dans `public/video/parcours-eleve.webm`, l'écran du formateur à côté de celui du téléphone. Le seed est relancé au début : les séances de démo en cours repartent de zéro. Voir [scripts/index.md](scripts/index.md).

## À savoir
- Prisma reste en version 6 : la version 7 demande une autre configuration.
- Une nouvelle variable se déclare dans `.env.example`, sans valeur secrète. Docker la lit dans `.env`.
- Ajouter un composant shadcn/ui : `npx shadcn@latest add <nom>`.
- Effacer la base locale et ses données : `docker compose down -v`.
