-- =====================================================================
-- 0008 — Website chatbot booking integration
-- Depends on: 0001_init.sql, 0002_booking_intake.sql
-- Safe to re-run (IF NOT EXISTS / OR REPLACE / DROP ... IF EXISTS).
--
-- Adds:
--   * booking_source / proposed slot / rejection_reason columns
--   * 'alternative_proposed' and 'cancelled' appointment statuses
--   * submit_booking() v2 — source + consent params, rate limit
--   * booking_status() — public, sanitized status lookup by ref+mobile
-- =====================================================================

alter table public.appointments
  add column if not exists booking_source text not null default 'website_form';
alter table public.appointments
  add column if not exists proposed_date date;
alter table public.appointments
  add column if not exists proposed_time text;
alter table public.appointments
  add column if not exists rejection_reason text;

create index if not exists appointments_booking_source_idx on public.appointments(booking_source);

-- widen the status check for the approval workflow states
alter table public.appointments
  drop constraint if exists appointments_status_check;
alter table public.appointments
  add constraint appointments_status_check
  check (status in ('pending','confirmed','rejected','completed','alternative_proposed','cancelled'));

-- ---------------------------------------------------------------------
-- submit_booking v2
--
-- p_source identifies the intake channel ('website_form', 'website_chatbot',
-- ...). p_consent must be true for chatbot submissions — the website form
-- keeps working with the default.
--
-- Abuse protection: max 8 submissions per mobile number per hour.
-- The old 9-arg overload is dropped first so PostgREST never sees an
-- ambiguous candidate; every parameter after p_mobile has a default, so
-- existing website callers are unaffected.
-- ---------------------------------------------------------------------
drop function if exists public.submit_booking(text, text, text, text, date, text, text, text, text);

create or replace function public.submit_booking(
  p_full_name text,
  p_mobile text,
  p_email text default '',
  p_treatment_type text default '',
  p_preferred_date date default null,
  p_preferred_time text default '',
  p_message text default '',
  p_preferred_doctor text default '',
  p_honeypot text default '',
  p_source text default 'website_form',
  p_consent boolean default false
) returns text
language plpgsql security definer set search_path = public as $$
declare
  v_ref text;
  v_recent int;
begin
  -- Honeypot: legitimate visitors never fill the hidden "company" field.
  if coalesce(p_honeypot, '') <> '' then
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
  -- Chatbot bookings must carry explicit patient consent.
  if p_source = 'website_chatbot' and p_consent is not true then
    raise exception 'patient consent is required';
  end if;
  -- Rate limit: at most 8 submissions per mobile per hour.
  select count(*) into v_recent
    from public.appointments
   where mobile = trim(p_mobile)
     and created_at > now() - interval '1 hour';
  if v_recent >= 8 then
    raise exception 'too many booking requests, please try again later';
  end if;

  insert into public.appointments (
    full_name, mobile, email, treatment_type, preferred_date,
    preferred_time, message, preferred_doctor, company, status,
    booking_source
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
    'pending',
    left(coalesce(nullif(trim(p_source), ''), 'website_form'), 40)
  ) returning booking_ref into v_ref;

  return v_ref;
end;
$$;

revoke all on function public.submit_booking(text, text, text, text, date, text, text, text, text, text, boolean) from public;
grant execute on function public.submit_booking(text, text, text, text, date, text, text, text, text, text, boolean) to anon, authenticated;

-- ---------------------------------------------------------------------
-- booking_status — public lookup so the chatbot can tell the patient
-- where their request stands. Requires BOTH booking_ref and mobile so a
-- reference alone cannot enumerate other patients' bookings. Returns a
-- small sanitized jsonb — never internal notes or staff data.
-- ---------------------------------------------------------------------
create or replace function public.booking_status(
  p_ref text,
  p_mobile text
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  r public.appointments%rowtype;
begin
  if coalesce(trim(p_ref), '') = '' or p_mobile !~ '^[6-9][0-9]{9}$' then
    return jsonb_build_object('found', false);
  end if;

  select * into r
    from public.appointments
   where booking_ref = upper(trim(p_ref))
     and mobile = trim(p_mobile)
   limit 1;

  if not found then
    return jsonb_build_object('found', false);
  end if;

  return jsonb_build_object(
    'found', true,
    'booking_ref', r.booking_ref,
    'status', r.status,
    'treatment_type', r.treatment_type,
    'preferred_doctor', r.preferred_doctor,
    'preferred_date', r.preferred_date,
    'preferred_time', r.preferred_time,
    'proposed_date', r.proposed_date,
    'proposed_time', r.proposed_time,
    'booking_source', r.booking_source,
    'updated_at', r.updated_at
  );
end;
$$;

revoke all on function public.booking_status(text, text) from public;
grant execute on function public.booking_status(text, text) to anon, authenticated;
