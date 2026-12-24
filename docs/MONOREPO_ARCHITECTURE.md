# Monorepo Architecture — Website + Windows Desktop App

Date: 2026-12-24
Status: **Proposal — awaiting approval before implementation.**

---

## 1. Target repository layout

```
vedic-skin-asthetics/
│
├── index.html                  # WEBSITE — unchanged
├── package.json                # WEBSITE — unchanged (no workspaces added)
├── package-lock.json           # WEBSITE — unchanged
├── vite.config.ts              # WEBSITE — unchanged
├── tsconfig.json               # WEBSITE — unchanged (include: ["src"])
├── tailwind.config.js          # WEBSITE — unchanged
├── postcss.config.js           # WEBSITE — unchanged
├── vercel.json                 # WEBSITE deploy — unchanged
├── SETUP.md                    # WEBSITE docs — unchanged
├── .env.example                # WEBSITE env template — unchanged
│
├── src/                        # WEBSITE React app — unchanged
├── public/                     # WEBSITE static assets — unchanged
│
├── desktop/                    # NEW — Electron + React + TypeScript app
│   ├── package.json            # own deps: electron, electron-vite,
│   │                           # electron-builder, better-sqlite3, react,
│   │                           # react-dom, react-router-dom, @supabase/supabase-js
│   ├── electron.vite.config.ts # three targets: main / preload / renderer
│   ├── tsconfig.json           # desktop-only; does NOT extend root tsconfig
│   ├── electron-builder.yml    # Windows NSIS installer config
│   ├── resources/              # icon, installer assets
│   └── src/
│       ├── main/               # Electron main process (Node)
│       │   ├── index.ts        # app lifecycle, window, IPC registration
│       │   ├── db/             # SQLite connection + migrations runner
│       │   └── ipc/            # IPC handlers (appointments, clients, sync…)
│       ├── preload/            # contextBridge API surface (typed)
│       └── renderer/           # React UI (own index.html, own Tailwind or CSS)
│           ├── index.html
│           ├── src/
│           │   ├── main.tsx
│           │   ├── App.tsx
│           │   ├── pages/      # Dashboard, Appointments, Clients, …
│           │   └── components/
│
├── shared/                     # NEW — canonical domain contracts
│   ├── package.json            # private, types-only (no runtime deps)
│   ├── tsconfig.json
│   └── src/
│       ├── types/              # Appointment, Treatment, ClinicSettings, …
│       ├── schemas/            # validation (zod or hand-rolled — see §5)
│       └── constants/          # categories, statuses, time slots
│
├── supabase/                   # EXISTING — extended, never moved
│   ├── migrations/0001_init.sql      # website schema (untouched)
│   ├── migrations/0002_*.sql …        # NEW: desktop tables (clients,
│   │                                # visits, staff, inventory…)
│   ├── functions/              # NEW: Edge Functions if server logic needed
│   └── seed.sql                # website seed (untouched)
│
├── website-integration/        # NEW — contract between website & desktop
│   ├── README.md               # how bookings flow website → Supabase → desktop
│   ├── appointment-payload.md  # field-by-field contract docs
│   └── src/                    # optional shared payload builders/validators
│
└── docs/
    ├── PROJECT_AUDIT.md        # this audit (done)
    ├── MONOREPO_ARCHITECTURE.md# this document
    └── DESKTOP_ROADMAP.md      # phased implementation plan (next)
```

## 2. How the strict rules map to the design

| Rule | Enforcement |
|---|---|
| Don't recreate/overwrite website | Website files are never edited by desktop work. Only *new* sibling directories are added. |
| Don't overwrite root `package.json` | Root manifest stays website-only. **No npm workspaces** — each app installs independently. |
| Don't change Vite config unnecessarily | `vite.config.ts` untouched; desktop uses its own `electron.vite.config.ts`. |
| Don't break Vercel deploy | `vercel.json` + `npm run build` → `dist/` unchanged. Desktop lives outside Vite's root; `vercel deploy` uploads the folder but Vercel only builds the root Vite app. `desktop/node_modules` is gitignored and not needed by the website build. |
| No Electron code in website `src/` | All main/preload code under `desktop/src/main`, `desktop/src/preload`. |
| Desktop has own package.json/build | `desktop/package.json` + `electron.vite.config.ts` + `electron-builder.yml`. |
| Isolated dependencies | Two lockfiles (`package-lock.json` root, `desktop/package-lock.json`). No shared `node_modules`. |
| Shared Supabase backend, separated policies | New tables get their own migrations + RLS. Website tables keep existing policies; desktop tables get `is_admin()`-gated or dedicated `is_staff()` policies — decided per table in migration `0002`. |
| SQLite exclusively for desktop local DB | `better-sqlite3` (synchronous, mature, works with electron-builder via prebuilds). DB file lives in `app.getPath('userData')` — never inside the repo or website `dist/`. |
| Local desktop data independent of deploy | SQLite file is per-machine; website deploy cannot touch it. |
| Installer build ≠ website build | `npm run dist` inside `desktop/` only; root scripts untouched. |
| Website deploy needs no Electron deps | Vercel runs root `npm install && npm run build` — Electron never enters that graph. |
| Version-controlled migrations | All schema changes as numbered files in `supabase/migrations/`, applied via Supabase CLI (`supabase db push`) or SQL editor — documented in `docs/`. |
| Inspect before modifying | Done — see `PROJECT_AUDIT.md`; no existing file has been modified. |

## 3. Data architecture

```
                ┌─────────────────────────────┐
                │        Supabase (cloud)      │
                │  website tables (0001)       │
                │  + desktop tables (0002+)    │
                │  RLS: public / is_admin()    │
                └───────▲───────────────▲───────┘
                        │ anon key       │ staff/admin auth
        ┌───────────────┴───┐   ┌───────┴───────────────┐
        │  Website (Vercel) │   │  Desktop (Electron)    │
        │  React SPA        │   │  React renderer        │
        │  reads published  │   │  SQLite (local truth)  │
        │  + admin CRUD     │   │  sync engine ⇅         │
        └───────────────────┘   └───────────────────────┘
```

- **Website → cloud:** unchanged. Public reads + appointment inserts + admin CRUD.
- **Desktop → cloud:** authenticated staff sync appointments/clients/etc. via
  Supabase JS with the same anon key + Supabase Auth login (staff accounts in
  `admin_profiles` or a new `staff_profiles` role — see open questions).
- **Desktop local:** SQLite is the operational store (fast, offline-capable).
  A sync layer pushes/pulls deltas; conflicts resolved last-write-wins with
  `updated_at` (mirrors the existing `touch_updated_at` trigger convention).
- **Booking flow:** website `appointments` insert (status `pending`) → desktop
  sync pulls new rows → staff confirms/schedules locally → status pushes back
  → website admin sees updates. Contract documented in
  `website-integration/appointment-payload.md`.

## 4. Desktop app — proposed module set (to confirm)

Assumed front-desk/clinic-management scope — **needs your confirmation**:

1. **Dashboard** — today's appointments, pending count, quick stats
2. **Appointments** — calendar/list, confirm/reschedule/complete, sync status
3. **Clients** — patient profiles, visit history, notes
4. **Treatments & Packages** — local catalog mirroring Supabase `treatments`
5. **Staff** — team schedule/assignments (optional phase)
6. **Reports** — daily collections, visit counts (optional phase)
7. **Settings** — Supabase connection, sync controls, backup/export SQLite

## 5. Technical choices for `desktop/`

| Concern | Choice | Why |
|---|---|---|
| Bundler | `electron-vite` | One config builds main+preload+renderer; HMR in dev |
| UI | React 18 + react-router-dom + Tailwind 3 | Mirrors website stack; can reuse brand palette by copying `tailwind.config.js` values into desktop config (not importing root files) |
| Local DB | `better-sqlite3` | Sync API, transactions, single-file DB, electron-builder friendly |
| DB migrations | numbered `.sql` files in `desktop/src/main/db/migrations/`, applied on startup | Same convention as `supabase/migrations/` |
| Cloud | `@supabase/supabase-js` in renderer via IPC or directly | Same backend as website |
| Validation | `zod` schemas in `shared/src/schemas` | Shared between desktop forms and (optionally) website later |
| Packaging | `electron-builder` NSIS → `.exe` installer | Standard Windows installer |
| Auth | Supabase email/password, gate via `admin_profiles`/`staff_profiles` | Reuses existing `is_admin()` RLS |

`shared/` consumption without touching root `package.json`:

- Desktop: TS `paths` alias in `desktop/tsconfig.json` → `../shared/src`.
- Website: **unchanged for now** (keeps its own `src/types`). Optional Phase 6:
  switch website imports to `shared/` — small, reviewable diff, only if you
  approve touching website files later.

## 6. Implementation sequence (after approval)

- **Phase 0 — Docs (this task):** audit + architecture ✅
- **Phase 1 — Scaffold `desktop/`:** package.json, electron-vite config,
  tsconfigs, empty main/preload/renderer, "Hello" window builds & runs.
- **Phase 2 — SQLite layer:** connection in `userData`, migration runner,
  schema for appointments/clients/settings, seed from Supabase snapshot.
- **Phase 3 — Desktop UI shell:** sidebar layout, dashboard, appointments
  list with local CRUD, brand styling.
- **Phase 4 — Supabase sync:** auth screen, pull/push engine, conflict policy,
  sync status UI.
- **Phase 5 — Packaging:** electron-builder NSIS config, icon, installer
  smoke test, auto-update decision (later).
- **Phase 6 — Cloud schema:** `supabase/migrations/0002_*.sql` for new desktop
  tables + RLS; apply to Supabase project.
- **Phase 7 — Integration docs:** finalize `website-integration/` contract;
  optional website type consolidation into `shared/`.
- **Phase 8 — Verify:** `npm run build` (website) still green, `vercel deploy`
  unaffected, `desktop` dev + installer both work.

## 7. Open questions for you

1. **Desktop feature scope** — is the module list in §4 correct? Anything
   missing (billing/inventory/attendance)?
2. **Staff vs admin roles** — should desktop users be the same `admin_profiles`
   accounts as the website admin, or a separate `staff` role with limited
   permissions?
3. **Offline requirement** — must the desktop work fully offline and sync later,
   or is online-only acceptable for v1?
4. **Shared types consolidation** — OK to eventually point website `src/types`
   imports at `shared/` (minor website edits), or keep them duplicated?
5. **Supabase project** — is the `0001_init.sql` migration already applied to a
   real Supabase project? If not, Phase 6 should include applying it.
