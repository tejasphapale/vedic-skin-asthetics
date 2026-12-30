-- =====================================================================
-- 0002 — Website booking intake hardening
-- Depends on: 0001_init.sql (public.appointments exists)
-- Safe to re-run (IF NOT EXISTS / OR REPLACE / DROP POLICY IF EXISTS).
-- =====================================================================

-- Extra fields the desktop booking-review workflow needs. All nullable or
-- defaulted so the existing website insert keeps working unchanged.
alter table public.appointments
  add column if not exists booking_ref text;
alter table public.appointments
  add column if not exists preferred_doctor text;
alter table public.appointments
  add column if not exists company text not null default '';  -- honeypot

-- Backfill booking refs for existing rows (deterministic, idempotent).
update public.appointments
set booking_ref = 'BK-' || upper(substr(replace(id::text, '-', ''), 1, 8))
where booking_ref is null;

alter table public.appointments
  alter column booking_ref set default ('BK-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)));

create index if not exists appointments_booking_ref_idx on public.appointments(booking_ref);

-- ---------------------------------------------------------------------
-- Spam protection: reject inserts where the honeypot field is filled.
-- The public form never renders `company`, so legitimate submissions
-- always send ''. Bots that fill every field get silently rejected.
-- ---------------------------------------------------------------------
drop policy if exists "public insert appointments" on public.appointments;
create policy "public insert appointments" on public.appointments
  for insert with check (status = 'pending' and company = '');

-- NOTE: member read/update policies on public.appointments are created in
-- 0003_clinic_core.sql, after app_members and is_clinic_member() exist.

-- ---------------------------------------------------------------------
-- Public booking submission RPC.
-- The anon role has INSERT but no SELECT on public.appointments, so the
-- website cannot read back the generated booking_ref from a plain insert.
-- This SECURITY DEFINER function validates input, applies the same
-- honeypot rule as the RLS policy, inserts the enquiry and returns only
-- the booking reference — never the row itself.
-- ---------------------------------------------------------------------
create or replace function public.submit_booking(
  p_full_name text,
  p_mobile text,
  p_email text default '',
  p_treatment_type text default '',
  p_preferred_date date default null,
  p_preferred_time text default '',
  p_message text default '',
  p_preferred_doctor text default '',
  p_honeypot text default ''
) returns text
language plpgsql security definer set search_path = public as $$
declare
  v_ref text;
begin
  -- Honeypot: legitimate visitors never fill the hidden "company" field.
  if coalesce(p_honeypot, '') <> '' then
    -- Silently accept-and-discard so bots get no signal.
    return 'BK-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
  end if;

  if length(trim(coalesce(p_full_name, ''))) < 2 then
    raise exception 'full_name is required';
  end if;
  if p_mobile !~ '^[6-9][0-9]{9}$' then
    raise exception 'valid 10-digit mobile is required';
  end if;
  if length(trim(coalesce(p_treatment_type, ''))) = 0 then
    raise exception 'treatment_type is required';
  end if;
  if p_preferred_date is not null and p_preferred_date < current_date then
    raise exception 'preferred_date cannot be in the past';
  end if;

  insert into public.appointments (
    full_name, mobile, email, treatment_type, preferred_date,
    preferred_time, message, preferred_doctor, company, status
  ) values (
    left(trim(p_full_name), 120),
    trim(p_mobile),
    left(coalesce(p_email, ''), 160),
    left(trim(p_treatment_type), 160),
    p_preferred_date,
    left(coalesce(p_preferred_time, ''), 20),
    left(coalesce(p_message, ''), 2000),
    left(coalesce(p_preferred_doctor, ''), 120),
    '',
    'pending'
  ) returning booking_ref into v_ref;

  return v_ref;
end;
$$;

revoke all on function public.submit_booking(text, text, text, text, date, text, text, text, text) from public;
grant execute on function public.submit_booking(text, text, text, text, date, text, text, text, text) to anon, authenticated;
