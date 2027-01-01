-- 0010_realtime_appointments.sql
--
-- Publishes public.appointments to Supabase Realtime so the clinic desktop
-- app receives INSERT/UPDATE events the moment a website booking (or a
-- status change such as an accepted alternative slot) lands.
--
-- The desktop app subscribes with the signed-in clinic user's JWT; RLS
-- still applies — only clinic members (app_members) can read rows, and
-- anon has INSERT-only, so no patient data leaks to the public.
--
-- Apply in the Supabase dashboard: SQL Editor → paste → Run.
-- Safe to re-run.

alter publication supabase_realtime add table public.appointments;
