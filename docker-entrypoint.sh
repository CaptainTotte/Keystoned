#!/bin/sh
set -e

echo "Applying database schema..."
npx prisma db push 2>&1

echo "Running seed..."
npx tsx prisma/seed.ts 2>&1 || echo "Seed skipped or already seeded"

echo "Starting application..."
exec su -s /bin/sh nextjs -c "node server.js"
