#!/bin/sh
set -eu

# Algunos proveedores (p. ej. Railway) montan el volumen como root, por lo que
# el directorio de datos no pertenece al usuario `node`. El contenedor inicia
# como root solo para corregir la propiedad y luego baja privilegios.
if [ "$(id -u)" = "0" ]; then
  if [ "${DATABASE_PATH:-/data/database.sqlite}" != ":memory:" ]; then
    db_dir="$(dirname "$DATABASE_PATH")"
    mkdir -p "$db_dir"
    chown -R node:node "$db_dir"
  fi
  exec setpriv --reuid=node --regid=node --init-groups -- "$0" "$@"
fi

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
