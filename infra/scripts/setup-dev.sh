#!/usr/bin/env bash
set -euo pipefail

echo "🚀 Setting up RecoLayer development environment..."

# Check prerequisites
command -v node >/dev/null 2>&1 || { echo "Node.js 20+ required"; exit 1; }
command -v pnpm >/dev/null 2>&1 || { echo "pnpm 9+ required. Run: npm i -g pnpm"; exit 1; }
command -v docker >/dev/null 2>&1 || { echo "Docker required"; exit 1; }

# Copy env if it doesn't exist
if [ ! -f .env ]; then
  cp .env.example .env
  echo "✅ Created .env from .env.example — update secrets before running"
fi

# Install dependencies
echo "📦 Installing dependencies..."
pnpm install

# Start infrastructure (databases)
echo "🐳 Starting infrastructure containers..."
docker compose -f infra/docker/docker-compose.dev.yml up -d

# Wait for PostgreSQL to be ready
echo "⏳ Waiting for PostgreSQL..."
until docker exec recolayer_postgres_dev pg_isready -U recolayer -q 2>/dev/null; do
  sleep 2
done
echo "✅ PostgreSQL ready"

# Wait for Neo4j to be ready
echo "⏳ Waiting for Neo4j (this takes ~30s)..."
until curl -sf http://localhost:7474 > /dev/null 2>&1; do
  sleep 5
done
echo "✅ Neo4j ready"

# Run PostgreSQL migrations
echo "🗄️  Running PostgreSQL migrations..."
cd apps/api && pnpm migration:run && cd ../..
echo "✅ PostgreSQL schema applied"

# Neo4j constraints/indexes are applied automatically by Neo4jService.onModuleInit()
# when the API starts. Nothing to run here.

echo ""
echo "✅ Setup complete!"
echo ""
echo "Start developing:"
echo "  pnpm dev:api       → NestJS API on http://localhost:3001"
echo "  pnpm dev:dashboard → Dashboard on http://localhost:3000"
echo "  pnpm dev:store     → Demo Store on http://localhost:3002"
echo ""
echo "Or start all at once:"
echo "  pnpm dev"
echo ""
echo "Neo4j Browser: http://localhost:7474 (neo4j / recolayer_neo4j_password)"
