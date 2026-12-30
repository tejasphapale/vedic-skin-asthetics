# Clinic Software — Architecture (Phase 1)

## Process model

```
┌─────────────────────────── Electron ───────────────────────────┐
│                                                                 │
│  MAIN PROCESS (Node)              PRELOAD          RENDERER     │
│  ┌──────────────────────┐   contextBridge   ┌────────────────┐  │
│  │ main.ts              │   ──────────────► │ React 18 SPA   │  │
│  │  ├─ BrowserWindow    │   window.         │ HashRouter     │  │
│  │  │   (sandboxed)     │   clinicApi       │  ├─ /login     │  │
│  │  ├─ ipc/handlers     │   (typed, narrow) │  └─ MainLayout │  │
│  │  ├─ security/        │                   │      modules   │  │
│  │  │   ipcGuard (zod)  │                   └────────────────┘  │
│  │  └─ database/        │                                        │
│  │      adapter (sql.js)│                                        │
│  └──────────┬───────────┘                                        │
│             │                                                    │
│   %APPDATA%/vedic-skin-asthetics-clinic/clinic.db                │
└─────────────────────────────────────────────────────────────────┘
            │  Phase 6: sync engine ⇅ Supabase (Postgres)
            ▼
     ┌─────────────┐         ┌──────────────┐
     │  Website    │ bookings│  Supabase    │
     │  (Vercel)   │ ──────► │  Postgres    │
     └─────────────┘         └──────────────┘
```

## Key decisions

| Decision | Choice | Rationale |
|---|---|---|
| SQLite driver | `sql.js` (WASM) | `better-sqlite3` needs MSVC build tools or Electron-ABI prebuilds; clinic machines can't be assumed to have them. The `LocalDatabase` adapter preserves a better-sqlite3-like API so a swap later is contained to `electron/database/`. |
| Persistence | whole-file export, debounced 750 ms + 30 s interval + on quit | sql.js keeps the DB in memory; atomic tmp+rename writes avoid corruption. |
| Migrations | numbered `.sql` in `software/database/migrations`, tracked in `schema_migrations`, run in a transaction | Same convention as `supabase/migrations/`. |
| IPC | single `handle()` wrapper; channel→zod-schema map in `ipcGuard.ts` | Unknown channels and malformed args are rejected before reaching handlers. |
| Auth (Phase 1) | local `profiles` table, SHA-256 password hash, in-memory session | Real login flow now; Supabase Auth replaces it in Phase 2/6. |
| Routing | `HashRouter` | Required for `file://` loading in packaged Electron builds. |
| Demo data | `services/demo/demoData.ts`, always badged "Demo" | Dashboard proves layout before real records exist; no fake functionality. |

## Phase 2 additions (implemented)

- **Session persistence** — login sessions are encrypted with Electron
  `safeStorage` (DPAPI on Windows) into `userData/session.bin`; restored on
  launch after verifying the profile is still active. Logout deletes it.
- **Role-based access** — `RequireRole` route guard; roles live in
  `profiles.role` (owner/manager/staff/receptionist). Settings is gated to
  owner+manager.
- **Offline detection** — `app:network-status` IPC (`net.isOnline()` in main),
  polled every 15 s; header shows Online/Offline badge. All core features work
  offline because SQLite is the operational store.
- **Supabase connection** — URL + publishable anon key stored in
  `app_settings` (seeded from `.env.example` values), editable in Settings,
  tested via `/auth/v1/settings` (200 = reachable + key accepted, 401 = bad
  key). The service-role key is never used.
- **Backup & restore** — `backup:create|list|restore` IPC; snapshots of
  `clinic.db` in `userData/backups/`; restore requires explicit
  `confirm: 'RESTORE'` and an app restart.
- **Logging** — main-process file logger at
  `userData/logs/clinic-YYYY-MM-DD.log`.
- **Error handling** — React `ErrorBoundary` around the router; IPC arg
  validation errors surface as toasts.
- **Change password** — `auth:change-password` verifies the current password
  and rehashes (SHA-256; migrate to Argon2 when Supabase Auth lands).
- **Dashboard** — live SQLite stats plus real "recent registrations" and
  "upcoming appointments" feeds; demo data remains only on the revenue chart
  (billing ships in Phase 4).

## Phase 3 additions (implemented)

- **Migration `0002_phase3.sql`** — adds `doctors`, `patient_treatments`,
  `treatment_images`, `follow_ups`, `patient_consents`; extends `patients`
  (patient_code, medical history, meds, skin fields, archive flag),
  `staff` (schedule), `treatments` (prep/aftercare), `appointments`
  (doctor_id, cancel_reason, checked_in_at), `prescriptions` (draft/final/
  amended lifecycle + amendment tracking). Seeds Dr. Samiksha Godge.
- **IPC surface** (`electron/ipc/clinicHandlers.ts` + `ipcGuard.ts` zod
  schemas): patients CRUD/search/profile/archive, doctors & staff CRUD,
  treatment catalog CRUD, appointments list/create/update/status with
  doctor-overlap conflict detection, patient treatment records (clinical
  role only) with before/after image registration, prescriptions
  draft→final with amendment path, follow-ups, consent recording,
  media pick/read (role-gated, path-confined to `userData/patient-media`),
  print/PDF via hidden BrowserWindow.
- **Audit logging** — every mutation writes `audit_logs` with actor id.
- **Renderer modules** — Patients (search/pagination/register/edit/profile/
  archive + duplicate detection), Appointments (today/week/month, booking,
  reschedule, status pipeline, no-show, cancel-with-reason), Doctors &
  Staff, Treatments (catalog + clinical records + photo attach),
  Prescriptions (multi-item editor, draft/final, print + PDF export),
  Follow-ups (upcoming/overdue/completed). Patient detail page aggregates
  appointments, treatments, prescriptions and follow-ups.
- **Print templates** — `services/printing/templates.ts` (patient profile,
  prescription HTML) rendered through the main-process print pipeline.
- **Sidebar** — reorganised into Dashboard / CLINIC OPERATIONS / System.

## Phase 4 additions (implemented)

- **Migrations `0003_phase4.sql` + `0004_phase4_expenses.sql`** — extends
  `invoices` (discount type/value, CGST/SGST/IGST rates, tax label, doctor/
  appointment links, issue/cancel audit fields), `invoice_items`
  (treatment/patient_treatment links, per-line tax & discount), `payments`
  (receipt numbers, method detail, advance flag, collector), `expenses`
  (vendor, category, tax, status). New tables: `payment_allocations`,
  `patient_advances` + `advance_applications`, `refunds`, `credit_notes` +
  `credit_note_applications`, `expense_categories` (12 seeded), `vendors`.
- **Finance IPC** (`electron/ipc/financeHandlers.ts`, all zod-validated):
  invoice CRUD with draft→issue lifecycle (issued invoices immutable —
  adjustments via credit notes/cancel), automatic `INV-/RCP-/CN-/REF-YYYY-NNNN`
  numbering from `billing.*` settings, integer-paise totals, duplicate
  treatment-billing prevention, payments with multi-invoice allocations,
  unallocated-overflow → patient advance, advances apply-to-invoice,
  refunds (admin only, proportional allocation clawback), credit notes,
  expenses CRUD/archive (admin), vendors, expense categories,
  `finance:dashboard` + `finance:report` (all figures from real rows),
  `patient-account:get` (invoices/payments/advances/refunds/totals),
  `invoices:billable` (unbilled treatment records + completed appointments).
- **Money math** — all financial computation in the main process using
  integer paise; invoice status recomputed from allocations + advance
  applications + credit notes after every mutation; never marks paid unless
  allocated total covers the balance.
- **Audit** — every financial mutation writes `audit_logs` with actor id and
  before/after details (expense update passes `{before, after}`).
- **Permissions** — billing/payments/advances: all roles; refunds, invoice
  cancel, credit notes, expense edit/archive, categories: owner+manager;
  financial dashboard/reports: owner+manager+staff.
- **Print templates** — A4 invoice (`invoiceHtml`) and 80 mm thermal receipt
  (`receiptHtml`) with clinic GSTIN/address/footer from `billing.*` settings;
  print + PDF export via the existing hidden-BrowserWindow pipeline.
- **Renderer modules** — FINANCE sidebar section: Financial Dashboard,
  Billing & Invoices (list/search/status, editor with catalogue + unbilled-
  treatment quick-add, detail view with pay/credit-note/cancel/print/PDF),
  Payments (record/advance/refund), Receipts (reprint/PDF), Patient Accounts
  (statement print, advance apply), Expenses (month filter, categories,
  vendors, archive/restore), Financial Reports (today/week/month/30d/custom
  range, collections chart, method/outstanding/expense breakdowns,
  invoice register). Main dashboard now charts real collections.
- **Billing settings** — Settings page section for clinic identity, GSTIN,
  document prefixes, default tax rate, currency, payment terms, receipt
  footer (`billing.*` keys).

## Phase 5 additions (implemented)

- **Migration `0005_phase5.sql`** — inventory categories (9 seeded) and
  locations (3 seeded); batch-level stock (`inventory_batches`) with
  expiry/quarantine status; immutable `stock_movements` ledger (12
  movement types, prev/updated qty, actor, reference); purchase orders
  (draft→approved→ordered→partially_received→received→closed) + goods
  receipts; `treatment_consumption_templates/items/records`;
  `equipment_assets` + `equipment_maintenance` + `equipment_documents`;
  versioned `consent_templates` + `consent_records` + `consent_signatures`.
  `products` extended (barcode, brand, category_id, min/max stock,
  location, track_batches, archived); `suppliers` extended (code,
  category, GSTIN, payment terms, archived).
- **Inventory IPC** (`electron/ipc/inventoryHandlers.ts`, all
  zod-validated): products/categories/locations CRUD + archive/restore,
  batches with FEFO allocation (earliest expiry first, expired and
  quarantined stock hard-blocked), 30/60/90-day expiry warnings,
  stock adjustments that always write ledger rows, supplier CRUD,
  purchase-order lifecycle + partial goods receiving that creates
  batches + movements in one transaction, consumption templates with
  stock-availability preview and confirm-time FEFO deduction linked to
  `patient_treatments` (duplicate deduction blocked, admin reversal),
  equipment + maintenance scheduling, consent templates/records with
  signature capture and version history, inventory dashboard + reports,
  and secure attachments (`attachments:pick`/`attachments:read` confined
  to `userData/attachments`).
- **Permissions** — inventory view: all roles; stock/product writes:
  owner+manager+staff; purchasing/adjustments/consumption-config/
  equipment-costs/consents: owner+manager; expired-stock disposal:
  owner only. Receptionist gets read-only stock visibility.
- **Renderer modules** — new INVENTORY & RESOURCES sidebar section:
  Inventory Dashboard (valuation, low/out-of-stock, expiry buckets,
  recent movements, monthly purchases, consumption summary), Products
  (search/SKU/barcode, category filter, detail with batch breakdown +
  movement history, archive/restore), Categories, Batches & Expiry
  (FEFO view, quarantine, expiry report), Stock Movements (immutable
  ledger browser + manual adjust/transfer), Suppliers (profile, supplied
  products, purchase history, balances), Purchase Orders (editor,
  approve/order/receive workflow, print/PDF PO), Treatment Consumption
  (templates, preview, confirm against patient treatment), Equipment &
  Assets (register, maintenance schedule, warranty/maintenance reminders,
  documents), Inventory Reports (12 report types, CSV export, print),
  Consents (template designer, record creation, signature capture,
  printable consent, version history).
- **Phase 4/3 polish** — expense receipt attachment picker,
  `patient-treatments:get` endpoint + before/after image gallery viewer
  on the patient profile, secure attachment viewing for equipment docs.

## Phase 6 additions (implemented)

- **Migration `0006_phase6.sql`** — `booking_requests` (website intake
  review queue), `sync_cursors` (per-entity/per-direction cloud
  positions), `sync_conflicts` (review queue), `devices` (multi-device
  registry), `sync_runs` (run history), `notification_log` (outbound
  queue), `backup_runs` (verified-backup history);
  `patients.notify_opt_out` channel opt-outs; `sync.*`/`notify.*`
  app_settings seeds.
- **Sync engine** (`electron/sync/`): entity manifest (~55 tables),
  cursor-based push/pull over PostgREST with `Prefer:
  resolution=merge-duplicates`, exponential-backoff retry via
  `synchronization_queue`, idempotent upserts, tombstone deletes,
  per-entity conflict policies (append-only financial/stock tables
  dedupe by PK; mutable records compare `updated_at` and route
  conflicts to `sync_conflicts` for owner/manager review), automatic
  scheduler (startup + interval + post-mutation), device
  registration/heartbeat to cloud `app_devices`.
- **Cloud schema** (`supabase/migrations/0002–0007`): website booking
  hardening (`booking_ref`, `preferred_doctor`, honeypot `company`,
  member read/update policies, `submit_booking` SECURITY DEFINER RPC),
  53 `app_*` tables mirroring local schema (text PKs for seeded IDs,
  integer flags, numeric money), `app_members` role mapping for RLS,
  append-only policies on financial/stock/audit tables, private
  `clinic-files` storage bucket. Manifest:
  `supabase/MIGRATION_MANIFEST.md`.
- **Booking intake** (`electron/sync/booking.ts`): pulls website
  `public.appointments` enquiries → local `booking_requests`;
  approve creates a real patient (optional) + appointment in one
  transaction, links `booking_request_id`, echoes `confirmed` back to
  the cloud row; reject stores reason. Nothing auto-confirms.
- **Notifications** (`electron/sync/notify.ts`): template renderer +
  `notification_log` queue for whatsapp/email/sms via a configurable
  relay endpoint (`notify.edge_function_url`); opt-out aware;
  unconfigured channels stay `unconfigured` — never faked as sent.
- **Secure files**: `files:upload/signed-url/download` against private
  `clinic-files` bucket with signed URLs; local `userData/attachments`
  remains the offline cache.
- **Backups**: kinds (manual/auto_daily/pre_migration/pre_update/
  pre_restore), SHA-256 + `PRAGMA integrity_check` verification before
  a backup counts as successful, `backup_runs` history, restore
  verifies first, pre-migration safety backup on startup.
- **UI**: Booking Requests (clinic ops), Cloud & Sync (config, cloud
  sign-in, run-now, conflicts review, devices, run history, queue),
  Notifications (channel status, relay config, log, retry, dispatch),
  dashboard cloud/bookings/backup widget, Settings backup history +
  verify.
- **Electron 45 + zod 4 + react-router 7** upgraded for security;
  NSIS config polished (icon, artifact name, `deleteAppDataOnUninstall:
  false`, version 1.0.0).

## Module phasing

Navigation covers all 13 modules. Functional in Phase 5: **Dashboard**,
**Patients, Appointments, Doctors & Staff, Treatments (catalog + clinical
records), Prescriptions, Follow-ups**, **Billing & Invoices, Payments,
Receipts, Patient Accounts, Expenses, Financial Dashboard, Financial
Reports**, **Inventory Dashboard, Products, Categories, Batches & Expiry,
Stock Movements, Suppliers, Purchase Orders, Treatment Consumption,
Equipment & Assets, Inventory Reports, Consents**, and **Settings**
(incl. billing settings).

| Phase | Modules |
|---|---|
| 1 | Shell, login, dashboard, IPC, SQLite, tests |
| 2 | Session persistence, roles, offline detection, Supabase connection test, backup/restore, logging, settings, change password |
| 3 | Patients, appointments, doctors & staff, treatments + clinical records, prescriptions, follow-ups, consents/media |
| 4 | Billing & invoices, payments, receipts, patient accounts/advances, expenses, financial dashboard & reports, billing settings |
| 5 | Inventory, batches/expiry/FEFO, suppliers, purchase orders & goods receipt, stock movement ledger, treatment consumption, equipment/assets, consents + attachments, inventory reports |
| 6 (this) | Supabase cloud schema + RLS, sync engine, website booking intake, notifications, secure files, backup/DR, security audit, production release |
