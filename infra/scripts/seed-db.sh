#!/usr/bin/env bash
set -euo pipefail

echo "🌱 Seeding database..."

# Check API is running
API_URL="${API_URL:-http://localhost:3001/api/v1}"

# Register default tenant
echo "Creating default tenant..."
RESPONSE=$(curl -s -X POST "$API_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Demo Admin",
    "email": "admin@demo.recolayer.ai",
    "password": "Demo@123456",
    "tenantName": "Demo Store"
  }')

ACCESS_TOKEN=$(echo "$RESPONSE" | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)
echo "✅ Tenant created"

# Generate API key
echo "Generating API key..."
API_KEY_RESPONSE=$(curl -s -X POST "$API_URL/tenant/api-keys" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "Demo API Key"}')

API_KEY=$(echo "$API_KEY_RESPONSE" | grep -o '"key":"[^"]*"' | cut -d'"' -f4)
echo "API Key: $API_KEY"
echo ""
echo "✅ Seed complete!"
echo ""
echo "Add to .env:"
echo "RECOLAYER_API_KEY=$API_KEY"
