# Supabase Migration Manifest — Vedic Skin Aesthetics

Apply **in order** in the Supabase SQL Editor (Dashboard → SQL Editor), or via
`supabase db push` if the CLI is linked. Every file is idempotent
(`IF NOT EXISTS` / `OR REPLACE` / `DROP POLICY IF EXISTS`) and non-destructive.

| # | File | Purpose | Depends on |
|---|------|---------|------------|
| 1 | `0001_init.sql` | Website schema (content, `public.appointments` intake, website-images bucket, `is_admin()`) | — |
| 2 | `0002_booking_intake.sql` | `appointments` +`booking_ref`/`preferred_doctor`/honeypot `company`, member read/update policies | 1 |
| 3 | `0003_clinic_core.sql` | `app_members`, role helpers (`app_role`, `is_clinic_member`, `app_has_role`), profiles, patients, doctors, staff, treatments, appointments, consultations, patient_treatments, treatment_images, follow_ups, patient_consents, prescriptions(+items) | 1 |
| 4 | `0004_clinic_billing.sql` | invoices(+items), payments, allocations, advances(+applications), refunds, credit_notes(+applications), vendors, expense_categories, expenses | 3 |
| 5 | `0005_clinic_inventory.sql` | inventory categories/locations, products, suppliers, batches, stock_movements, transfers, legacy inventory_transactions, purchase_orders(+items), goods_receipts(+items), consumption templates/items/records, equipment(+maintenance/documents), consent templates/records/signatures | 4 |
| 6 | `0006_clinic_platform.sql` | app_settings, app_audit_logs, app_devices, app_sync_runs, app_sync_checkpoints, private `clinic-files` storage bucket | 5 |
| 7 | `0007_rls.sql` | Enables RLS on all `app_*` tables + role policies + `clinic-files` storage policies | 2–6 |
| — | `seed.sql` | Website demo content (optional) | 1 |

## After applying

1. **Create auth users** (Authentication → Users → Add user) for each staff
   member. Email confirmation can stay on; passwords are managed by Supabase
   Auth — never reuse local SHA-256 hashes.
2. **Register memberships** — for each auth user, insert into `app_members`:
   ```sql
   insert into public.app_members (user_id, email, full_name, role)
   select id, email, raw_user_meta_data->>'full_name', 'owner'
   from auth.users where email = 'owner@vedicskin.local';
   ```
   The first member must be `owner` or nobody can write.
3. **Verify**: `select count(*) from pg_tables where schemaname='public' and substring(tablename from 1 for 4)='app_';`
   should return 53 (note: `like 'app_%'` also matches `appointments` —
   the underscore is a wildcard; use the substring form above), and every
   `app_*` table should have `rowsecurity = true`
   (`select relname from pg_class c join pg_namespace n on n.oid=c.relnamespace
   where n.nspname='public' and substring(c.relname from 1 for 4)='app_'
   and c.relkind='r' and not c.relrowsecurity;`
   must return 0 rows).

## Design notes

- `app_` prefix avoids collision with website tables (`treatments`,
  `appointments` exist already with different shapes).
- `id` columns are `text` — local seeded IDs (`ec-rent`, `icat-*`,
  `c3d4e5f6-…`) are not RFC-4122 UUIDs.
- Flags stay `integer` 0/1 to round-trip SQLite payloads unchanged.
- Money is `numeric(14,2)`; all financial math remains in the desktop main
  process (integer paise). The cloud is a replica, not a recomputing ledger.
- `stock_movements`, `app_audit_logs`, allocations and signatures are
  append-only in RLS — corrections happen via new rows, never UPDATE/DELETE.
- No `password_hash` anywhere in the cloud schema.
