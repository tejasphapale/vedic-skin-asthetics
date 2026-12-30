# Database Architecture

Two stores, one logical model:

- **Local:** SQLite (`software/database/migrations/0001_init.sql`) — operational
  store for the desktop app. File: `%APPDATA%/vedic-skin-asthetics-clinic/clinic.db`.
- **Cloud:** PostgreSQL via Supabase — shared backend with the website.
  Website schema lives in `supabase/migrations/0001_init.sql` (do not modify).
  Desktop tables will arrive as `supabase/migrations/0002_*.sql` in Phase 6.

## Local schema (Phase 1 + Phase 3 + Phase 4 + Phase 5 — implemented)

Phase 1 created 20 tables; `0002_phase3.sql` adds/extends for clinic
operations; `0003_phase4.sql` + `0004_phase4_expenses.sql` add the billing
and financial layer; `0005_phase5.sql` adds inventory, procurement,
equipment and consent management:

**Phase 3 new tables:** `doctors` · `patient_treatments` · `treatment_images` ·
`follow_ups` · `patient_consents`

**Phase 4 new tables:** `payment_allocations` (one payment → many invoices) ·
`patient_advances` + `advance_applications` · `refunds` · `credit_notes` +
`credit_note_applications` · `expense_categories` (12 seeded) · `vendors`

**Phase 5 new tables:** `inventory_categories` (9 seeded) ·
`inventory_locations` (3 seeded) · `inventory_batches` (batch/expiry,
FEFO) · `stock_movements` (immutable ledger, 12 movement types) ·
`purchase_orders` + `purchase_order_items` · `goods_receipts` +
`goods_receipt_items` · `treatment_consumption_templates` + `_items` +
`_records` · `equipment_assets` · `equipment_maintenance` ·
`equipment_documents` · `consent_templates` (versioned) ·
`consent_records` · `consent_signatures`

**Phase 5 extensions:** `products` (+barcode, brand, category_id,
min/max_stock, location_id, track_batches, is_archived, image_path) ·
`suppliers` (+supplier_code, category, gstin, payment_terms, is_archived)

**Phase 4 extensions:** `invoices` (+doctor_id, appointment_id, discount_type/
value, tax_label, cgst/sgst/igst rates, issued_by/at, cancelled_by/at,
cancel_reason, overdue_at) · `invoice_items` (+item_type, treatment_id,
patient_treatment_id, tax_rate, discount) · `payments` (+receipt_number,
method_detail, is_advance, collected_by, card_last4) · `expenses`
(+vendor_id, vendor_name, category_id, tax_amount, attachment_path, status,
updated_by)

**Extended (Phase 3):** `patients` (+patient_code unique `VSA-NNNNN`, medical_history,
existing_medications, skin_type, skin_concerns, archived) · `staff`
(+working_days/start_time/end_time) · `treatments` (+prep/aftercare/
is_featured) · `appointments` (+doctor_id FK, cancel_reason, checked_in_at)
· `prescriptions` (+status draft/final/amended, follow_up_at, amended_from,
amendment_reason)

All UUID text PKs, ISO timestamps, indexes on patient/doctor/date/status
columns, `ON DELETE` rules for referential integrity.

`profiles` · `patients` · `treatments` · `appointments` · `consultations` ·
`prescriptions` + `prescription_items` · `invoices` + `invoice_items` ·
`payments` · `suppliers` · `products` · `inventory_transactions` ·
`expenses` · `staff` + `staff_attendance` · `audit_logs` ·
`synchronization_queue` · `app_settings` · `schema_migrations`

Notable constraints:

- `appointments.status`: scheduled/confirmed/in_progress/completed/cancelled/no_show
- `appointments.source`: desktop/website/phone/walk_in — website bookings land here
- `invoices.status`: draft/issued/partially_paid/paid/cancelled/refunded
  (`overdue` is derived at read time from `due_date` + balance)
- `payments.method`: cash/upi/debit_card/credit_card/card/bank_transfer/online/other
- Financial math uses integer paise in the main process (`financeHandlers.ts`);
  every mutation writes `audit_logs` with actor + before/after details
- `billing.*` app_settings keys drive document numbering
  (`INV-/RCP-/CN-/REF-YYYY-NNNN`), default tax rate, GSTIN, receipt footer
- `inventory.*` app_settings keys: `default_location`, `allow_negative`
- Stock truth lives in `inventory_batches` + `stock_movements`; `products.quantity`
  is the cached total — every change writes an immutable movement row
- `consent_templates.version` increments on edit; `consent_records`
  keep per-version history; signatures stored as `consent_signatures`
  (acknowledgement capture, not a verified digital signature)
- Attachments (expense receipts, equipment documents, consent scans) are
  files under `userData/attachments`, referenced by `attachment_path`;
  reads are confined to that directory
- `synchronization_queue`: outbox pattern for offline-first sync
- `audit_logs`: written by IPC handlers for mutations (Phase 1: create/update)

## Cloud schema (Phase 6 — authored, pending application)

Cloud migrations live in `supabase/migrations/` and are applied **in
order** per `supabase/MIGRATION_MANIFEST.md`:

| File | Contents |
|---|---|
| `0001_init.sql` | Website schema (pre-existing; still unapplied on the project) |
| `0002_booking_intake.sql` | `appointments` +`booking_ref`/`preferred_doctor`/honeypot `company`, member policies, `submit_booking()` RPC |
| `0003_clinic_core.sql` | `app_members`, role helpers, profiles, patients, doctors, staff, treatments, appointments, consultations, patient_treatments, treatment_images, follow_ups, patient_consents, prescriptions(+items) |
| `0004_clinic_billing.sql` | invoices(+items), payments, allocations, advances(+applications), refunds, credit_notes(+applications), vendors, expense_categories, expenses |
| `0005_clinic_inventory.sql` | inventory categories/locations, products, suppliers, batches, stock_movements, transfers, purchase_orders(+items), goods_receipts(+items), consumption templates/items/records, equipment(+maintenance/documents), consent templates/records/signatures |
| `0006_clinic_platform.sql` | app_settings, app_audit_logs, app_devices, app_sync_runs, app_sync_checkpoints, `clinic-files` bucket |
| `0007_rls.sql` | RLS + policies on every `app_*` table + storage policies |

Design: `app_` prefix avoids collision with website tables; `text` PKs
preserve seeded local IDs; integer flags and `numeric(14,2)` money
round-trip SQLite payloads; financial/stock/audit tables are
append-only in RLS; no password hashes in the cloud (`app_members`
maps Supabase Auth users → clinic roles).

**Status:** files authored and reviewed; NOT yet applied to the Supabase
project (requires SQL Editor access). Until applied, the desktop app
runs fully offline and sync reports "not configured".

## Sync rules (implemented)

- Outbox: mutations enqueue into `synchronization_queue`; the engine
  (`electron/sync/engine.ts`) pushes/pulls per-entity with cursors in
  `sync_cursors`, exponential backoff, idempotent upserts
  (`merge-duplicates`), tombstone deletes.
- Conflict policy per entity (`electron/sync/manifest.ts`): append-only
  tables (payments, stock_movements, allocations…) dedupe by PK;
  mutable records compare `updated_at` — newer wins, ties/conflicts
  write `sync_conflicts` rows for owner/manager review in the UI.
  Clinical and financial records are never silently overwritten.
- Website bookings flow `public.appointments` (status `pending`) →
  `booking:pull` → local `booking_requests` → human approve/reject →
  real appointment. The cloud row is marked `confirmed` on approval.
- Deletes are soft (`is_active`, status, tombstones) to keep sync
  unambiguous.

## Seeds

`database/seeds/0001_seed.sql` — owner profile (`owner@vedicskin.local` /
`vedic@123`, sha256), default `app_settings`, 5 starter treatments.
`0002_phase3.sql` (migration) seeds `doctors` with Dr. Samiksha Godge
(`DOC-001`).
`0002_supabase_seed.sql` — Supabase URL + publishable anon key.
Applied with `INSERT OR IGNORE`/numbered-migration tracking — safe to re-run.
