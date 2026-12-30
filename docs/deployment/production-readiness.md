# Production-Readiness Checklist — Vedic Skin Aesthetics

Date: 2026-12-24 · Statuses: **Verified** (tested and working) ·
**Requires configuration** (code complete, needs credentials/settings) ·
**Requires live testing** (blocked until Supabase cloud is activated).

## 1. Supabase cloud database

| Item | Status | Evidence |
|---|---|---|
| Migration files 0001–0007 authored, ordered, idempotent | Verified | Applied to real PostgreSQL 19 via `supabase/tests/embedded-pg` — 28/28 checks pass |
| Bugs found & fixed by that test | Verified | 0002 depended on `app_members` (created in 0003) → member policies moved to 0003; 0007 had top-level `perform` (plpgsql-only) → wrapped in `do` blocks; missing explicit grants → added to 0007 |
| Applied to live Supabase project | Requires configuration | No service-role/SQL access in repo — apply via SQL Editor per `MIGRATION_MANIFEST.md`, then run its verification queries |
| 53 `app_*` tables + RLS on all | Verified (on PG19 stub) | Re-check on live project after apply |
| `is_clinic_member()`, `app_role()`, `app_has_role()`, `submit_booking()` | Verified (on PG19 stub) | Functionally tested incl. honeypot discard |
| Data safety | Verified | All migrations `IF NOT EXISTS`/`OR REPLACE`/`DROP POLICY IF EXISTS`; re-run test passed; no DROP TABLE / destructive ops anywhere |

## 2. Authentication & roles

| Item | Status | Evidence |
|---|---|---|
| Local login/logout/session (offline fallback) | Verified | SHA-256 + DPAPI session blob; unchanged |
| Forced password change for default credential | Verified | Migration `0007_password_change.sql` flags any profile still on seed hash; `mustChangePassword` gates all routes to `/change-password`; flag cleared on change; applied to live clinic.db (owner flagged) |
| Supabase Auth users + `app_members` | Requires configuration | Create users in Supabase Auth, insert `app_members` rows (manifest §After applying) |
| Role matrix owner/manager/staff/receptionist | Verified (on PG19 stub) | staff reads clinical, receptionist denied clinical rows, non-member sees 0 rows, anon denied |
| Password reset / session refresh (cloud) | Requires live testing | Supabase Auth flows; code uses supabase-js session refresh |

## 3. Synchronization

| Item | Status | Evidence |
|---|---|---|
| Engine: cursors, push/pull, batching, dedupe, tombstones, child reconcile, conflicts, retry | Verified (unit, mocked HTTP) | `tests/sync-engine.test.ts` — pull apply, `pk:'key'` settings fix, review-conflict routing, idempotency, disabled skip |
| Engine bugs fixed this phase | Verified | `app_settings` (PK=`key`) pull was silently skipped → `pk` support added; `running` flag could stick after sync_runs insert failure → moved inside try |
| Offline-first operation | Verified | App fully functional offline; sync skipped with honest reason when disabled/not signed in |
| Live two-device sync | Requires live testing | Blocked on cloud apply + 2 configured devices — acceptance script below |
| Conflict review UI | Verified (code) | `sync_conflicts` queue + resolve local/cloud/ignore IPC + UI |

### Two-device acceptance script (run after cloud is live)

1. Device A: create patient → Sync now → Device B: Sync now → patient appears.
2. Device B: edit patient email → sync → Device A: sync → update appears.
3. Device A: create appointment → sync → Device B: sync → appears.
4. Both offline → A edits patient phone, B edits patient email → both online →
   sync → `sync_conflicts` shows divergent row (patient is `lww`, so newest
   wins + logged; invoices/payments are `review` → open conflict, no overwrite).
5. Repeat a push → no duplicates (idempotent upsert + PK dedupe).
6. Kill network mid-sync → restart → cursor resumes, no lost/duplicated rows.

## 4. Website booking

| Item | Status | Evidence |
|---|---|---|
| Form → `submit_booking` RPC → booking ref | Verified (on PG19 stub) | RPC returns `BK-XXXXXXXX`; anon cannot SELECT appointments |
| Honeypot spam discard | Verified (on PG19 stub) | Filled `company` → ref returned, 0 rows inserted |
| Desktop review → approve → appointment | Verified (code + unit) | `booking.ts` + BookingRequestsPage; duplicate approval blocked |
| Website deploy + live E2E | Requires live testing | Deploy after cloud apply; run one real submission |

## 5. Supabase Storage

| Item | Status | Evidence |
|---|---|---|
| Private `clinic-files` bucket + member policies | Verified (on PG19 stub) | Bucket created `public=false`; read=members, insert=OMS, delete=OM |
| Signed-URL upload/download from desktop | Requires live testing | `files:*` IPC + storagePath validation implemented; needs live bucket |

## 6. Backup & recovery

| Item | Status | Evidence |
|---|---|---|
| Manual/auto/pre-migration backups, SHA-256, `backup_runs` history | Verified | `electron/database/backup.ts`; pre-migration backups observed in userData |
| Integrity verification (`PRAGMA integrity_check` + FK check) | Verified | `software/restore-drill.cjs` — real drill: populated copy → backup → restore → all counts match, integrity ok, 0 FK violations |
| Restored DB opens in app | Verified (equivalent) | Restored file is a valid SQLite db opening in sql.js; app opens any valid clinic.db |
| Cloud PITR documentation | Verified | Documented in deployment docs (Supabase PITR is a dashboard setting) |

## 7. Notifications

| Item | Status | Evidence |
|---|---|---|
| Queue, templates, opt-out, honest statuses, retry | Verified (code review) | `notify.ts`: `sent` only on provider 2xx; `unconfigured`/`queued`/`skipped_optout`/`failed` real |
| Actual WhatsApp/email/SMS delivery | Requires configuration | Needs `notify.edge_function_url` + provider credentials |

## 8. Windows installer

| Item | Status | Evidence |
|---|---|---|
| NSIS build | Verified | `release/Vedic Skin Aesthetics Clinic Setup 1.0.0.exe` |
| Install → launch → DB init → restart | Verified | Silent `/S` install; app ran (4 processes), migrations dir shipped via extraResources |
| Uninstall → userData preserved → reinstall | Verified | clinic.db intact after uninstall; reinstall succeeded |
| Clean-machine test | Requires live testing | Tested on dev machine only |
| Code signing | Requires configuration | Unsigned → SmartScreen warning; add cert for public distribution |

## 9. Regression

| Check | Result |
|---|---|
| `npm run typecheck` (software) | ✅ clean |
| `npm run test` (software) | ✅ 25/25 (incl. new sync-engine tests) |
| `npm run build` (software) | ✅ |
| Website `npm run build` | ✅ untouched design/routes |
| PG migration suite | ✅ 28/28 on PostgreSQL 19 |

## Blocking items before production

1. Apply `supabase/migrations/0001–0007` in Supabase SQL Editor (manifest order) + run verification queries.
2. Create Supabase Auth users + `app_members` rows; each user sets password via Auth.
3. Deploy website; run one live booking → approve → appointment E2E.
4. Configure notification provider(s) or accept `unconfigured` state.
5. Create/verify `clinic-files` bucket is private; test one file upload.
6. Run two-device sync acceptance script.
7. (Recommended) code-signing certificate; clean-machine installer test.
