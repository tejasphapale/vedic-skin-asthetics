# Cloud Migration Manifest — PostgreSQL vs SQLite

Two migration sets exist. **They target different databases and must never be mixed.**

## PostgreSQL — Supabase cloud (`supabase/migrations/`)

Apply to the live project `zzomtqilkcobdrijeipm` **in this exact order**, one file at a time, in the Supabase SQL Editor:

| # | File | Creates | Verify after running |
|---|------|---------|----------------------|
| 1 | `0001_init.sql` | Website schema: `appointments` (intake), `clinic_settings`, `doctor_profiles`, `treatments`, `team_members`, `testimonials`, `gallery_images`, `awards`, `offers`, `site_content`; anon INSERT policy on appointments | `select count(*) from appointments` works as anon (returns 0, not error) |
| 2 | `0002_booking_intake.sql` | `booking_ref`, `preferred_doctor`, `company` honeypot on appointments; `submit_booking()` RPC (9-arg) | `select proname from pg_proc where proname='submit_booking'` returns 1 row |
| 3 | `0003_clinic_core.sql` | `app_members`, `is_clinic_member()`, `app_profiles`, `app_patients`, `app_doctors`, `app_staff`, `app_appointments`, `app_treatments`, `app_consultations`, `app_patient_treatments`, `app_follow_ups`, `app_patient_consents`, `app_prescriptions`, member read/update policies | `select count(*) from app_members` returns 0 as authenticated member |
| 4 | `0004_clinic_billing.sql` | `app_invoices`, `app_invoice_items`, `app_payments`, `app_payment_allocations`, `app_patient_advances`, `app_advance_applications`, `app_refunds`, `app_credit_notes`, `app_credit_note_applications`, `app_expenses`, `app_expense_categories`, `app_vendors` | tables listed above exist |
| 5 | `0005_clinic_inventory.sql` | `app_products`, `app_inventory_categories`, `app_inventory_batches`, `app_inventory_locations`, `app_stock_movements`, `app_suppliers`, `app_purchase_orders`, `app_purchase_order_items`, `app_goods_receipts`, `app_goods_receipt_items`, `app_equipment_assets`, `app_equipment_maintenance`, `app_treatment_consumption_*` | tables exist; member policies active |
| 6 | `0006_clinic_platform.sql` | `app_devices`, `app_sync_cursors`, `app_sync_conflicts`, `app_sync_runs`, `app_notification_log`, `app_backup_runs`, `app_app_settings`, `app_audit_log`, `app_synchronization_queue` | sync metadata tables exist |
| 7 | `0007_rls.sql` | Enables RLS on all `app_*` tables, member policies (select/insert/update/delete), `clinic-files` **private** storage bucket + object policies | `select relname, relrowsecurity from pg_class where relname like 'app_%'` → all `t` |
| 8 | `0008_booking_chatbot.sql` | `booking_source`, `proposed_date/time`, `rejection_reason` on appointments; statuses `alternative_proposed`,`cancelled`; **`submit_booking` v2** (11 args: +`p_source`, +`p_consent`, rate limit, consent enforcement); **`booking_status(p_ref,p_mobile)`** public RPC | both functions exist; `booking_status` returns `{"found":false}` for a bogus ref |
| 9 | `0009_sync_schema_fixes.sql` | `app_profiles.cloud_linked_at`, `app_consumption_records.updated_at`, `created_at` on `app_advance_applications`/`app_credit_note_applications` (backfilled) — aligns cloud columns with local sync cursors | `select column_name from information_schema.columns where table_name='app_profiles' and column_name='cloud_linked_at'` → 1 row |

**Never run in Supabase:** anything under `software/database/migrations/` or `software/database/seeds/` — those are SQLite (better-sqlite3) and use `INTEGER PRIMARY KEY`, `strftime()`, etc.

## SQLite — desktop local (`software/database/migrations/`)

Applied automatically by the Electron app at startup (`electron/database/migrate.ts`), tracked in `schema_migrations`. Never execute manually in Supabase.

| # | File | Purpose |
|---|------|---------|
| 0001 | `0001_init.sql` | Core auth/settings schema |
| 0002 | `0002_phase3.sql` | Patients, doctors, appointments, treatments, prescriptions, consents |
| 0003 | `0003_phase4.sql` | Billing: invoices, payments, advances, refunds, credit notes |
| 0004 | `0004_phase4_expenses.sql` | Expenses, vendors |
| 0005 | `0005_phase5.sql` | Inventory, suppliers, PO, equipment, consumption |
| 0006 | `0006_phase6.sql` | `booking_requests`, sync cursors/conflicts/devices/runs, `notification_log`, `backup_runs`, `synchronization_queue` |
| 0007 | `0007_password_change.sql` | Password-change support columns |
| 0008 | `0008_website_booking_flow.sql` | Rebuilds `booking_requests` (+`booking_source`, `proposed_*`, statuses `proposed`/`cancelled`) |
| 0009 | `0009_sync_cursor_columns.sql` | Adds `created_at`/`updated_at` cursor columns the sync engine needs (backfilled from `applied_at`/`created_at`) |

## Seeds

- `software/database/seeds/0001_seed.sql`, `0002_supabase_seed.sql` — **local dev only**, optional; contain demo credentials. Do not run against production clinic data.
- `supabase/seed.sql` — website demo content (treatments, testimonials, etc.); run only if the live site should show real content instead of `DUMMY_DATA` fallback.
