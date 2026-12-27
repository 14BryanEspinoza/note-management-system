#!/bin/sh
set -eu

# Seed the database only when explicitly requested. The default seed is
# idempotent; destructive --force requires SEED_FORCE=true.
if [ "${SEED_ON_START:-false}" = "true" ]; then
  if [ "${SEED_FORCE:-false}" = "true" ]; then
    echo "SEED_ON_START=true and SEED_FORCE=true: recreating demo data..."
    node dist/scripts/seed.js --force
  else
    echo "SEED_ON_START=true: loading idempotent demo data..."
    node dist/scripts/seed.js
  fi
fi

exec "$@"
