-- =====================================================================
-- 0003 — Clinic core schema (desktop app mirror)
-- Depends on: 0001_init.sql
-- All app_* tables live in public so PostgREST exposes them with zero
-- extra configuration. `id` columns are TEXT (local UUIDs are not all
-- RFC-4122 — e.g. seeded ids like 'ec-rent', 'DOC-001'-style codes).
-- Flag columns stay INTEGER 0/1 to round-trip the SQLite payloads
-- unchanged. Money columns are numeric(14,2); quantities double.
-- =====================================================================

-- ---------- membership & role helpers ----------
create table if not exists public.app_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null default 'staff'
    check (role in ('owner','manager','staff','receptionist')),
  is_active boolean not null default true,
  device_label text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.app_role()
returns text language sql security definer stable as $$
  select m.role from public.app_members m
  where m.user_id = auth.uid() and m.is_active
  limit 1;
$$;

create or replace function public.is_clinic_member()
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.app_members m
    where m.user_id = auth.uid() and m.is_active
  );
$$;

create or replace function public.app_has_role(roles text[])
returns boolean language sql security definer stable as $$
  select coalesce(public.app_role() = any(roles), false);
$$;

-- Clinic members can read website booking enquiries and update their
-- review status (created here because app_members must exist first).
drop policy if exists "member read appointments" on public.appointments;
create policy "member read appointments" on public.appointments
  for select using (public.is_clinic_member());

drop policy if exists "member update appointments" on public.appointments;
create policy "member update appointments" on public.appointments
  for update using (public.is_clinic_member())
  with check (public.is_clinic_member());

-- ---------- profiles (NO password_hash — cloud auth owns credentials) ----------
create table if not exists public.app_profiles (
  id text primary key,
  email text not null,
  full_name text not null,
  role text not null default 'owner',
  is_active integer not null default 1,
  supabase_user_id text,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists app_profiles_email_idx on public.app_profiles(lower(email));

-- ---------- patients ----------
create table if not exists public.app_patients (
  id text primary key,
  patient_code text,
  full_name text not null,
  mobile text not null,
  email text default '',
  date_of_birth text,
  gender text,
  blood_group text,
  address text default '',
  emergency_contact text default '',
  allergies text default '',
  medical_history text not null default '',
  existing_medications text not null default '',
  skin_type text,
  skin_concerns text not null default '',
  notes text default '',
  photo_url text,
  notify_opt_out text not null default '',
  is_active integer not null default 1,
  archived integer not null default 0,
  cloud_id text,
  sync_version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists app_patients_code_idx on public.app_patients(patient_code);
create index if not exists app_patients_mobile_idx on public.app_patients(mobile);

-- ---------- doctors ----------
create table if not exists public.app_doctors (
  id text primary key,
  doctor_code text unique,
  full_name text not null,
  specialization text not null default '',
  qualifications text not null default '',
  registration_no text not null default '',
  mobile text not null default '',
  email text not null default '',
  photo_url text,
  working_days text not null default 'mon,tue,wed,thu,fri,sat',
  start_time text not null default '10:00',
  end_time text not null default '18:00',
  consultation_fee numeric(14,2) not null default 0,
  is_active integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- staff ----------
create table if not exists public.app_staff (
  id text primary key,
  full_name text not null,
  role text not null default 'staff',
  designation text default '',
  mobile text default '',
  email text default '',
  joining_date text,
  salary numeric(14,2) default 0,
  working_days text not null default 'mon,tue,wed,thu,fri,sat,sun',
  start_time text not null default '10:00',
  end_time text not null default '19:00',
  is_active integer not null default 1,
  user_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.app_staff_attendance (
  id text primary key,
  staff_id text not null references public.app_staff(id) on delete cascade,
  date text not null,
  status text not null default 'present',
  notes text default '',
  created_at timestamptz not null default now(),
  unique (staff_id, date)
);

-- ---------- treatments (desktop catalog — distinct from website treatments) ----------
create table if not exists public.app_treatments (
  id text primary key,
  name text not null,
  category text not null default 'skin',
  description text default '',
  duration_minutes integer not null default 30,
  price numeric(14,2) not null default 0,
  prep_instructions text not null default '',
  aftercare_instructions text not null default '',
  is_featured integer not null default 0,
  is_active integer not null default 1,
  cloud_id text,
  sync_version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- appointments (desktop schedule — distinct from website intake) ----------
create table if not exists public.app_appointments (
  id text primary key,
  patient_id text references public.app_patients(id) on delete set null,
  patient_name text not null,
  patient_mobile text not null default '',
  treatment_id text references public.app_treatments(id) on delete set null,
  treatment_name text default '',
  doctor_id text references public.app_doctors(id) on delete set null,
  scheduled_at timestamptz not null,
  duration_minutes integer not null default 30,
  status text not null default 'scheduled',
  source text not null default 'desktop',
  staff_id text,
  cancel_reason text not null default '',
  checked_in_at timestamptz,
  notes text default '',
  cloud_id text,
  sync_version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists app_appointments_scheduled_idx on public.app_appointments(scheduled_at);
create index if not exists app_appointments_status_idx on public.app_appointments(status);
create index if not exists app_appointments_patient_idx on public.app_appointments(patient_id);

-- ---------- consultations ----------
create table if not exists public.app_consultations (
  id text primary key,
  patient_id text not null references public.app_patients(id) on delete cascade,
  appointment_id text references public.app_appointments(id) on delete set null,
  clinician_id text,
  skin_type text,
  concerns text default '',
  observations text default '',
  assessment text default '',
  recommendations text default '',
  follow_up_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists app_consultations_patient_idx on public.app_consultations(patient_id);

-- ---------- patient treatment records ----------
create table if not exists public.app_patient_treatments (
  id text primary key,
  patient_id text not null references public.app_patients(id) on delete cascade,
  doctor_id text references public.app_doctors(id) on delete set null,
  treatment_id text references public.app_treatments(id) on delete set null,
  appointment_id text references public.app_appointments(id) on delete set null,
  consultation_date text not null,
  skin_assessment text not null default '',
  treatment_performed text not null default '',
  clinical_observations text not null default '',
  doctor_notes text not null default '',
  follow_up_at timestamptz,
  status text not null default 'completed',
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists app_pt_patient_idx on public.app_patient_treatments(patient_id);

-- ---------- treatment images (metadata only; files in private bucket) ----------
create table if not exists public.app_treatment_images (
  id text primary key,
  patient_treatment_id text references public.app_patient_treatments(id) on delete cascade,
  patient_id text not null references public.app_patients(id) on delete cascade,
  kind text not null default 'photo',
  file_path text not null,
  storage_path text,
  caption text not null default '',
  uploaded_by text,
  created_at timestamptz not null default now()
);
create index if not exists app_ti_patient_idx on public.app_treatment_images(patient_id);

-- ---------- follow ups ----------
create table if not exists public.app_follow_ups (
  id text primary key,
  patient_id text not null references public.app_patients(id) on delete cascade,
  treatment_id text references public.app_treatments(id) on delete set null,
  patient_treatment_id text references public.app_patient_treatments(id) on delete set null,
  doctor_id text references public.app_doctors(id) on delete set null,
  scheduled_at timestamptz not null,
  reason text not null default '',
  notes text not null default '',
  status text not null default 'scheduled',
  completed_at timestamptz,
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists app_fu_status_idx on public.app_follow_ups(status, scheduled_at);

-- ---------- patient consents (Phase 3 simple records) ----------
create table if not exists public.app_patient_consents (
  id text primary key,
  patient_id text not null references public.app_patients(id) on delete cascade,
  treatment_id text references public.app_treatments(id) on delete set null,
  consent_type text not null default 'treatment',
  signed_by text not null default '',
  signed_at timestamptz not null,
  document_path text,
  notes text not null default '',
  created_by text,
  created_at timestamptz not null default now()
);
create index if not exists app_pc_patient_idx on public.app_patient_consents(patient_id);

-- ---------- prescriptions ----------
create table if not exists public.app_prescriptions (
  id text primary key,
  patient_id text not null references public.app_patients(id) on delete cascade,
  consultation_id text references public.app_consultations(id) on delete set null,
  doctor_id text,
  prescription_date text not null,
  notes text default '',
  status text not null default 'final',
  follow_up_at timestamptz,
  amended_from text,
  amendment_reason text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.app_prescription_items (
  id text primary key,
  prescription_id text not null references public.app_prescriptions(id) on delete cascade,
  medication text not null,
  dosage text default '',
  frequency text default '',
  duration text default '',
  instructions text default '',
  created_at timestamptz not null default now()
);
create index if not exists app_pi_rx_idx on public.app_prescription_items(prescription_id);
