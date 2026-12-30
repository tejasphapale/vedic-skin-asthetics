-- =====================================================================
-- 0009 — Sync schema alignment fixes
-- Depends on: 0003_clinic_core.sql, 0004_clinic_billing.sql,
--             0005_clinic_inventory.sql
-- Safe to re-run (IF NOT EXISTS / OR REPLACE / UPDATE backfills).
--
-- Aligns cloud columns with the local SQLite schema so the desktop
-- sync engine's cursor columns and push payloads match:
--   * app_profiles.cloud_linked_at   (set by cloud:sign-in locally)
--   * app_consumption_records.updated_at (LWW cursor; local has it)
--   * app_advance_applications.created_at   (append cursor)
--   * app_credit_note_applications.created_at (append cursor)
-- Existing rows are backfilled from their timestamp siblings.
-- =====================================================================

alter table public.app_profiles
  add column if not exists cloud_linked_at timestamptz;

alter table public.app_consumption_records
  add column if not exists updated_at timestamptz;
update public.app_consumption_records
   set updated_at = created_at
 where updated_at is null;
alter table public.app_consumption_records
  alter column updated_at set default now();

alter table public.app_advance_applications
  add column if not exists created_at timestamptz;
update public.app_advance_applications
   set created_at = applied_at
 where created_at is null;
alter table public.app_advance_applications
  alter column created_at set default now();
alter table public.app_advance_applications
  alter column created_at set not null;

alter table public.app_credit_note_applications
  add column if not exists created_at timestamptz;
update public.app_credit_note_applications
   set created_at = applied_at
 where created_at is null;
alter table public.app_credit_note_applications
  alter column created_at set default now();
alter table public.app_credit_note_applications
  alter column created_at set not null;
