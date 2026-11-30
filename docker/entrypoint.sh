#!/bin/sh
set -eu
echo "Waiting for Postgres..."
i=0
until pg_isready -d "$DATABASE_URL" >/dev/null 2>&1; do
  i=$((i + 1))
  if [ "$i" -gt 60 ]; then
    echo "Database did not become ready."
    exit 1
  fi
  sleep 2
done
echo "Applying Prisma migrations..."
npx prisma db migrate
echo "Trying optional pgvector setup..."
psql "$DATABASE_URL" -v ON_ERROR_STOP=0 -f /app/scripts/enable-pgvector.sql || echo "pgvector step did not apply. Lexical search remains active."
echo "Starting SAMANVAYA..."
exec node server.js
