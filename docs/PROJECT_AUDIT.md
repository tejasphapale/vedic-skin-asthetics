# Project Audit — Vedic Skin Aesthetics

Date: 2026-12-24
Scope: full inspection of the existing repository before monorepo expansion.

---

## 1. What exists today

A single Vite + React 18 + TypeScript single-page application (SPA) — the public
clinic website with a built-in admin dashboard — plus a Supabase schema and a
Vercel deployment. There is **no desktop application yet**.

### Root files

| File | Purpose |
|---|---|
| `index.html` | Vite entry HTML (viewport, fonts, SEO meta, logo favicon) |
| `package.json` | Website deps/scripts only — **must not be overwritten** |
| `vite.config.ts` | Minimal: `@vitejs/plugin-react` only |
| `tsconfig.json` | `include: ["src"]` — website sources only |
| `tailwind.config.js` | Brand palette (primary/gold/bronze/cream/dark/coal), serif+sans fonts |
| `postcss.config.js` | Tailwind + Autoprefixer |
| `vercel.json` | SPA rewrite `/(.*) → /index.html` (added for client-side routing) |
| `.env.example` | Documents `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, clinic contact fallbacks |
| `.gitignore` | Ignores `node_modules`, `dist`, `.env*`, `.vercel`, logs |
| `SETUP.md` | Human setup guide (Supabase + admin user creation) |

### `src/` — website application (~35 files)

- `main.tsx` — `BrowserRouter` (v7 future flags) → `SiteDataProvider` → `App`
- `App.tsx` — `AdminAuthProvider`, SEO title manager, `SiteLoader` (animated
  preloader), `PublicChatbot`, `AnimatedRoutes` (`AnimatePresence mode="wait"` +
  per-route `motion.div`)
- `pages/` — 15 public pages: Home, About, Doctor, Treatments, TreatmentDetail,
  Team, Awards, Gallery, Reviews, Appointment, Contact, Privacy, Terms, NotFound
- `admin/` — `/admin` area: `Login`, `AdminLayout`, `Dashboard`,
  `AppointmentsAdmin`, `EntityPages` (Treatments/Team/Testimonials/Gallery/
  Awards/Offers CRUD), `SettingsPage`, `CrudPage` (generic CRUD form),
  `AdminAuthContext` (Supabase email/password auth + `admin_profiles` check)
- `components/` — Navbar (mega menu), Footer, Chatbot, FloatingButtons, Logo,
  Reveal (`whileInView` scroll animations), SectionHeading, Preloader
- `layouts/PageShell.tsx` — navbar/footer wrapper + scroll-to-top on route change
- `context/SiteDataContext.tsx` — fetches `SiteData` once via `fetchSiteData()`,
  exposes `{ data, loading, refresh }`
- `services/api.ts` — all Supabase queries: public reads (published-only),
  `submitAppointment` (insert, status forced `pending`), admin CRUD helpers,
  `adminUploadImage` → `website-images` storage bucket
- `lib/supabase.ts` — client created **only if** `VITE_SUPABASE_URL` +
  `VITE_SUPABASE_ANON_KEY` are set; otherwise `supabase = null` → demo mode
- `data/dummy.ts` — `DUMMY_DATA` fallback (settings, doctor, treatments, team,
  testimonials, gallery) using Unsplash image URLs
- `types/index.ts` — shared domain types (see §3)

### `supabase/` — cloud backend definitions

- `migrations/0001_init.sql` (235 lines) — full schema + RLS + storage bucket:
  - Tables: `clinic_settings`, `doctor_profiles`, `treatments`, `team_members`,
    `appointments`, `testimonials`, `gallery_images`, `awards`, `offers`,
    `admin_profiles`
  - `touch_updated_at()` trigger on all content tables
  - RLS: public read = `published = true` rows only; public insert on
    `appointments` restricted to `status='pending'`; `public.is_admin()`
    security-definer function gates all admin policies
  - Storage bucket `website-images` (public read, admin write)
- `seed.sql` — placeholder content

**Important:** there is no `supabase/config.toml`, no Supabase CLI linkage, and
no `.env` in the repo — the migration has likely only been run manually (if at
all). The deployed Vercel site currently runs in **demo mode** (dummy data,
appointments logged to console).

### `public/`

- `images/vedic-skin-aesthetics-logo.png` — the only real asset
- `robots.txt`, `sitemap.xml` — still contain placeholder domain (SETUP.md
  notes to update before launch)

---

## 2. Runtime / build facts

- Node scripts: `dev` (vite), `build` (`tsc -b && vite build` → `dist/`),
  `preview`
- Deployed on Vercel: project `tejasphapales-projects/vedic-skin-asthetic`,
  production URL `https://vedic-skin-asthetic.vercel.app` (verified 200 on `/`
  and `/about`)
- Key deps: `react@18`, `react-dom@18`, `react-router-dom@6.27`,
  `framer-motion@12.43`, `@supabase/supabase-js@2.45`, `lucide-react`,
  `tailwindcss@3`
- No test suite, no linter config, no CI.

## 3. Domain model (canonical types in `src/types/index.ts`)

`ClinicSettings`, `DoctorProfile`, `Treatment` (category: skin|hair|cosmetology|
nutrition), `TeamMember`, `Appointment` (status: pending|confirmed|rejected|
completed), `Testimonial`, `GalleryImage`, `Award`, `Offer`, `SiteData`.

## 4. Security posture

- RLS enabled on every table; public surface is read-published + insert-pending
  appointments only.
- Admin auth = Supabase Auth email/password + `admin_profiles` membership row.
- No service-role key anywhere in the repo (correct).
- `.env*` fully gitignored; `vercel link` created `.env.local` containing a
  `VERCEL_OIDC_TOKEN` — ignored by `.env*` rule, do not commit.

## 5. Risks / gaps relevant to the desktop app

1. **No `.env`** — Supabase is unconfigured locally and on Vercel; everything
   runs on `DUMMY_DATA`. The desktop app must not depend on this being fixed,
   but real sync requires the env vars on both sides.
2. **No migration tooling** — `supabase/` is plain SQL files run manually.
   New desktop-related tables need new numbered migrations (`0002_…`, …).
3. **Appointments have no client/patient entity** — only free-text fields.
   A desktop "management" app will likely need `clients`/`patients`, visit
   records, maybe billing — these are NEW tables, not changes to existing ones.
4. **ID strategy** — all IDs are `uuid`; desktop SQLite should mirror this.
5. **Image storage** — website images live in Supabase Storage; desktop should
   store local files under the OS app-data dir and only sync metadata/URLs.
6. **`src/types` vs `shared/`** — types currently live inside website `src`.
   Duplicating them into `shared/` risks drift; the plan proposes a careful,
   optional consolidation (see architecture doc §6).

## 6. Constraints honoured by this audit

- Root `package.json`, `vite.config.ts`, `tsconfig.json`, `tailwind.config.js`,
  `index.html`, and all of `src/` are **untouched** by this task.
- Only new directories/files were added: `docs/`, `website-integration/`.
