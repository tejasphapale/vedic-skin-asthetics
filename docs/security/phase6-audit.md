# Phase 6 Security Audit — Vedic Skin Aesthetics

Date: 2026-12-24 · Scope: Electron main/preload/IPC, renderer, Supabase
schema/RLS, website booking path, dependencies, file handling.

## Electron / renderer isolation — PASS

| Check | Status |
|---|---|
| `contextIsolation` | ✅ enabled (`main.ts` webPreferences) |
| `nodeIntegration` | ✅ disabled |
| `sandbox` | ✅ enabled |
| IPC surface | ✅ single allow-list (`ipcGuard.ts` → `ipcContracts`), every channel zod-validated before the handler runs; unknown channels throw |
| Navigation | ✅ `will-navigate` blocked except `file://`; `setWindowOpenHandler` denies in-app windows, external links go to system browser |
| Secrets in renderer | ✅ none — only the Supabase **publishable anon key** is stored (app_settings); service-role key is never used anywhere in code |
| Password storage | ✅ local SHA-256 (legacy fallback) + DPAPI-encrypted session blob; cloud passwords managed by Supabase Auth — hashes are never copied |
| File access | ✅ attachments confined to `userData/attachments`; `files:*` storage paths validated (no `..`, no absolute paths, charset allow-list); `backup:verify/restore` names restricted to `*.db` filenames |
| SQL injection | ✅ all queries are parameterized prepared statements (sql.js bindings); no string-interpolated user input in SQL |
| XSS | ✅ React escaping; no `dangerouslySetInnerHTML` in app code; CSP meta in `index.html` |
| Logging | ✅ no passwords, tokens or patient payloads written to logs (audit log stores actor + entity ids) |

## Supabase / cloud — PASS (pending application)

- RLS enabled on all 53 `app_*` tables (`0007_rls.sql`); role checks via
  `app_members` → `app_role()`/`app_has_role()`.
- Append-only RLS on `app_stock_movements`, `app_audit_logs`,
  `app_payment_allocations`, `app_advance_applications`,
  `app_credit_note_applications`, `app_consent_signatures` — corrections
  require new rows.
- `app_settings` read restricted to members; write owner/manager.
- Website intake: anon can INSERT `public.appointments` only with
  `status='pending'` and empty honeypot `company`; SELECT/UPDATE limited
  to clinic members. `submit_booking()` RPC is SECURITY DEFINER with
  input validation, length caps and honeypot discard; EXECUTE granted to
  `anon, authenticated` only.
- `clinic-files` storage bucket is **private**; access via signed URLs
  only, policies scoped to clinic members.
- No service-role key in repo, website env, or desktop settings.

## Website booking — PASS

- Server-side validation in `submit_booking()` (name ≥2 chars, Indian
  mobile regex, treatment required, no past dates, length caps).
- Honeypot `company` field rejected silently (no signal to bots).
- Consent checkbox required client-side; privacy note shown.
- Booking ref (`BK-XXXXXXXX`) returned by RPC and shown on the
  confirmation screen.
- Desktop approval is a human action — public submit never creates a
  confirmed appointment.

## Dependency audit (`npm audit`)

### Software (desktop)

**Fixed this phase:**
- `electron` 33 → **45.8.2** (40+ CVEs incl. context-isolation bypass,
  ASAR integrity, sandbox escapes)
- `react-router-dom` 6 → **7.18.8** (open-redirect, ReDoS, constructor
  injection)
- `zod` 3 → **4.6.7** (memory-exhaustion on oversized collections)
- `electron-builder` 25 → **26.18.0** (tar/extract-zip chain partially)

**Remaining — dev/build chain only, NOT shipped in the app:**
- `vitest`/`tinypool`/`vite`/`esbuild` (test runner + dev server):
  critical/high advisories; fix requires vitest 5 + vite 8 major
  upgrades (breaking; deferred — dev-only attack surface)
- `tar`, `minimatch`, `semver` via `electron-builder`/`node-gyp`:
  build-machine only; the produced installer does not contain them

### Website

- `react-router-dom` → **7.18.8** (same advisories fixed)
- Remaining: `vite`/`esbuild` dev-server advisory — dev-only, the
  production `dist/` bundle is unaffected

## Findings & honest limitations

1. **Cloud migrations verified on real PostgreSQL 19** (embedded-postgres
   harness in `supabase/tests/embedded-pg`, 28/28 checks) — this caught and
   fixed three real bugs: `0002` referenced `app_members` before `0003`
   created it (member policies moved to `0003`); `0007` had top-level
   `perform` calls (plpgsql-only → wrapped in `do` blocks); table grants
   were implicit → explicit grants added to `0007`. **Still not applied to
   the live Supabase project** — apply per `MIGRATION_MANIFEST.md`.
2. **`app_settings` sync pull was silently broken** — its PK is `key`, not
   `id`; the engine skipped every pulled row. Fixed via `pk` support in
   the manifest/engine; regression-covered by `tests/sync-engine.test.ts`.
3. **Sync `running` flag could wedge** if the `sync_runs` insert threw
   (it sat outside the try/finally) — moved inside; sync can no longer
   stick in "already running" until restart.
4. **Default credential lockdown added** — migration `0007_password_change.sql`
   flags any profile still on the seed password hash; the app forces a
   `/change-password` screen before any module is reachable. Verified on
   the live clinic.db (owner flagged).
5. **Supabase Auth users not yet created** — `app_members` rows must be
   inserted per staff member (see manifest); until then cloud sign-in
   has no members and RLS denies everything (fail-closed — correct).
3. **Notification providers unconfigured** — WhatsApp/email/SMS show
   "not configured" until `notify.edge_function_url` + channel enables
   are set; messages are never faked as sent.
4. **Local auth remains SHA-256** — acceptable as an offline fallback
   for a single-clinic LAN app; cloud auth is the production path.
   Consider argon2/bcrypt if the threat model expands.
5. **No code-signing certificate** — Windows SmartScreen will warn on
   first install of the unsigned NSIS installer.
6. **Dev-dependency CVEs remain** (see above) — accepted risk; revisit
   when upgrading vitest/vite major versions.
7. **Installer lifecycle verified on this machine** — silent install,
   launch, DB init (migrations via `extraResources`), restart, uninstall
   with userData preserved, reinstall. Not yet tested on a clean machine;
   unsigned → SmartScreen warning expected.
