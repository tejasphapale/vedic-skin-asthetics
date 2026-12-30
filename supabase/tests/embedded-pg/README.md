# Embedded-PostgreSQL migration & RLS verification

Validates `supabase/migrations/0001–0007` against a **real PostgreSQL 19**
instance (no Supabase project needed). Applies a stub layer that mimics the
Supabase platform pieces the migrations depend on (`anon`/`authenticated`/
`service_role` roles, `auth.users` + `auth.uid()`, `storage.buckets` +
`storage.objects`), then runs 28 checks: migration application, table/RLS
coverage, helper functions, storage buckets, `submit_booking` RPC, honeypot
discard, role matrix (owner/staff/receptionist/non-member/anon), append-only
`app_stock_movements`, and idempotent re-runs.

This verifies SQL correctness and RLS *logic*. It does **not** verify the
live Supabase project — apply the migrations per `../MIGRATION_MANIFEST.md`
and re-run the manifest's verification queries there.

## Run

```bash
mkdir -p /tmp/pgtest && cd /tmp/pgtest
npm init -y && npm install embedded-postgres pg
cp <repo>/supabase/tests/embedded-pg/{run.mjs,stub.sql} .
# fix the MIGRATIONS path in run.mjs to point at your checkout
node run.mjs
```

Note: on machines without the Visual C++ 2015–2022 redistributable,
`@embedded-postgres/windows-x64` binaries fail with 0xC0000135. Copy
`vcruntime140.dll`, `vcruntime140_1.dll`, `msvcp140.dll`, `concrt140.dll`
from any installed app (e.g. Edge) into `native/bin/`.

Expected: `28/28 checks passed`.
