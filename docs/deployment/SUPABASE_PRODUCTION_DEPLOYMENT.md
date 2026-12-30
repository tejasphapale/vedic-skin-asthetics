# Supabase Production Deployment — Vedic Skin Aesthetics

Project ref: `zzomtqilkcobdrijeipm` · Dashboard: https://supabase.com/dashboard/project/zzomtqilkcobdrijeipm

> **Status as of this document:** the live database is EMPTY — no tables, no RPCs (verified via REST probes returning 404/PGRST202). This guide deploys the full schema. Nothing here has been applied yet; run the steps below manually in the SQL Editor.

## What gets deployed

Website content + booking intake (`public.*`) → clinic core (`app_*`) → billing → inventory → platform/sync metadata → RLS + private storage → chatbot booking RPCs.

## Step-by-step

1. Open **SQL Editor** → **New query**.
2. Paste the **entire contents** of `supabase/migrations/0001_init.sql` → Run. Expected: no errors; `appointments`, `clinic_settings`, `treatments`, etc. created.
3. Repeat in order for `0002_booking_intake.sql` … `0008_booking_chatbot.sql` — **one file per query, strictly sequential** (later files depend on earlier tables/functions).
4. Optional: run `supabase/seed.sql` once if you want real website content (treatments, testimonials, clinic settings) instead of the site's built-in demo fallback.

### Never execute in Supabase SQL Editor

- `software/database/migrations/*.sql` — SQLite syntax, will error.
- `software/database/seeds/*.sql` — SQLite demo data.
- Any `DROP`/`TRUNCATE`/`RESET` — not needed; the DB is empty anyway.

## Verify after each migration

| After | Check (SQL Editor) | Expected |
|---|---|---|
| 0001 | `select count(*) from public.appointments;` | `0` |
| 0002 | `select proname from pg_proc where proname='submit_booking';` | 1 row |
| 0003 | `select count(*) from public.app_members;` | `0` |
| 0007 | `select relname from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relrowsecurity and c.relname like 'app_%';` | ~50 rows |
| 0008 | `select proname, pronargs from pg_proc where proname in ('submit_booking','booking_status');` | `submit_booking`=11 args, `booking_status`=2 args |

## Final end-to-end verification

```sql
-- 1. Functions exist with correct signatures
select proname, pronargs from pg_proc
 where proname in ('submit_booking','booking_status') order by proname;
-- expect: booking_status|2, submit_booking|11

-- 2. RLS enabled everywhere it should be
select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname='public' and c.relkind='r' and c.relname like 'app_%' and not c.relrowsecurity;
-- expect: 0

-- 3. anon can call booking_status but learns nothing without ref+mobile
-- (run as anon via REST, see VERCEL_ENV_SETUP.md)
```

Then the live test: submit a booking on the website → confirm `booking_ref` returned → desktop app (signed into cloud) shows it under **Booking Requests** within ~60s → approve → one appointment created → `notification_log` shows the queued patient confirmation.

## Security notes

- `submit_booking` / `booking_status` are `SECURITY DEFINER` with `search_path = public`, granted to `anon, authenticated` only.
- `booking_status` requires **both** `booking_ref` and registered mobile; returns sanitized jsonb (no notes, no staff data).
- Rate limit: 8 submissions per mobile per hour; honeypot `company` field silently discards bots; `website_chatbot` source requires `p_consent = true`.
- All `app_*` tables are member-only via RLS; anon cannot read clinic records.
- `clinic-files` storage bucket is **private** — access only via signed URLs minted by the desktop app.
- The **service-role key must never** appear in Vercel env vars, website code, or the renderer. Only the publishable anon key is used client-side.
