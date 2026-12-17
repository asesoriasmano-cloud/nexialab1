#!/usr/bin/env bash
# Aplica las migraciones de supabase/migrations a un Postgres limpio y corre tests/db/smoke.sql.
# Uso: DATABASE_URL=postgres://user:pass@host:5432/db scripts/verify-migration.sh
# Con STUB_SUPABASE=1 (defecto) crea antes un `auth` mínimo, porque un Postgres plano no lo trae.
# La BD debe estar vacía: el script la deja con el esquema aplicado.
set -euo pipefail
: "${DATABASE_URL:?Define DATABASE_URL}"
cd "$(dirname "$0")/.."
psql() { command psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -q "$@"; }

if [ "${STUB_SUPABASE:-1}" = "1" ]; then psql -f tests/db/supabase-stub.sql; fi
for f in supabase/migrations/*.sql; do
  echo "→ $f"
  psql -f "$f"
done
psql -f tests/db/smoke.sql
psql -f tests/db/rls.sql
psql -f tests/db/h2.sql
psql -f tests/db/h3.sql
psql -f tests/db/h4.sql
psql -f tests/db/h4_equipo.sql
psql -f tests/db/h5.sql
psql -f tests/db/h6.sql
psql -f tests/db/h7.sql
psql -f tests/db/h8.sql
psql -f tests/db/h9.sql
psql -f tests/db/h10.sql
