#!/bin/sh
set -e

echo "Migrations..."
node_modules/.bin/prisma migrate deploy

if [ -f prisma/seed.ts ]; then
  echo "Données de démonstration..."
  node_modules/.bin/prisma db seed
fi

exec "$@"
