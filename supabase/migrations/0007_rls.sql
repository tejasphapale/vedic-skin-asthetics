-- =====================================================================
-- 0007 — Row Level Security for all clinic (app_*) tables
-- Depends on: 0002–0006. Idempotent: drops & recreates policies.
--
-- Role model (mirrors desktop gates):
--   owner/manager (OM)  — full control incl. financial adjustments,
--                         purchasing approval, settings, audit review
--   staff (S)           — clinical records, stock operations, billing
--   receptionist (R)    — patients, appointments, billing counters
--   public/anon         — website content + booking intake ONLY
-- =====================================================================

-- ---------- enable RLS everywhere ----------
do $$
declare t text;
begin
  foreach t in array array[
    'app_members','app_profiles','app_patients','app_doctors','app_staff',
    'app_staff_attendance','app_treatments','app_appointments','app_consultations',
    'app_patient_treatments','app_treatment_images','app_follow_ups',
    'app_patient_consents','app_prescriptions','app_prescription_items',
    'app_invoices','app_invoice_items','app_payments','app_payment_allocations',
    'app_patient_advances','app_advance_applications','app_refunds',
    'app_credit_notes','app_credit_note_applications','app_vendors',
    'app_expense_categories','app_expenses',
    'app_inventory_categories','app_inventory_locations','app_products',
    'app_suppliers','app_inventory_batches','app_stock_movements',
    'app_inventory_transfers','app_inventory_transactions',
    'app_purchase_orders','app_purchase_order_items','app_goods_receipts',
    'app_goods_receipt_items','app_consumption_templates','app_consumption_items',
    'app_consumption_records','app_equipment_assets','app_equipment_maintenance',
    'app_equipment_documents','app_consent_templates','app_consent_records',
    'app_consent_signatures','app_settings','app_audit_logs','app_devices',
    'app_sync_runs','app_sync_checkpoints'
  ] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- ---------- helper: drop+create policy ----------
create or replace function public.app_policy(
  polname text, tbl text, cmd text, using_expr text, check_expr text
) returns void language plpgsql as $$
begin
  execute format('drop policy if exists %I on public.%I', polname, tbl);
  if cmd = 'SELECT' then
    execute format('create policy %I on public.%I for select using (%s)',
      polname, tbl, using_expr);
  elsif cmd = 'INSERT' then
    execute format('create policy %I on public.%I for insert with check (%s)',
      polname, tbl, check_expr);
  elsif cmd = 'UPDATE' then
    execute format('create policy %I on public.%I for update using (%s) with check (%s)',
      polname, tbl, using_expr, check_expr);
  elsif cmd = 'DELETE' then
    execute format('create policy %I on public.%I for delete using (%s)',
      polname, tbl, using_expr);
  elsif cmd = 'ALL' then
    execute format('create policy %I on public.%I for all using (%s) with check (%s)',
      polname, tbl, using_expr, check_expr);
  end if;
end $$;

-- ============================================================
-- MEMBERSHIP
-- ============================================================
do $$
begin
  perform public.app_policy('members select own','app_members','SELECT',
    'user_id = auth.uid() or public.app_has_role(array[''owner'',''manager''])', null);
  perform public.app_policy('members write om','app_members','ALL',
    'public.app_has_role(array[''owner'',''manager''])',
    'public.app_has_role(array[''owner'',''manager''])');

  perform public.app_policy('profiles select members','app_profiles','SELECT',
    'public.is_clinic_member()', null);
  perform public.app_policy('profiles write om','app_profiles','ALL',
    'public.app_has_role(array[''owner'',''manager''])',
    'public.app_has_role(array[''owner'',''manager''])');
end $$;

-- ============================================================
-- FRONT-OF-HOUSE (all members incl. receptionist)
-- patients, appointments — receptionist registers/edits day-to-day
-- ============================================================
do $$
declare t text;
begin
  foreach t in array array['app_patients','app_appointments'] loop
    perform public.app_policy(t||' select',''||t,'SELECT','public.is_clinic_member()',null);
    perform public.app_policy(t||' insert',''||t,'INSERT',null,'public.is_clinic_member()');
    perform public.app_policy(t||' update',''||t,'UPDATE',
      'public.is_clinic_member()','public.is_clinic_member()');
    -- no DELETE policy: records are archived, never hard-deleted
  end loop;
end $$;

-- Reference data readable by all members
-- ============================================================
do $$
declare t text;
begin
  foreach t in array array[
    'app_doctors','app_staff','app_treatments','app_inventory_categories',
    'app_inventory_locations','app_vendors','app_expense_categories',
    'app_consumption_templates','app_consumption_items',
    'app_consent_templates','app_settings','app_devices','app_sync_runs',
    'app_sync_checkpoints'
  ] loop
    perform public.app_policy(t||' select',''||t,'SELECT','public.is_clinic_member()',null);
  end loop;
end $$;

-- OM-managed reference data
-- ============================================================
do $$
declare t text;
begin
  foreach t in array array[
    'app_doctors','app_staff','app_treatments','app_vendors',
    'app_expense_categories','app_consumption_templates',
    'app_consent_templates','app_settings'
  ] loop
    perform public.app_policy(t||' write om',''||t,'ALL',
      'public.app_has_role(array[''owner'',''manager''])',
      'public.app_has_role(array[''owner'',''manager''])');
  end loop;
end $$;

-- staff_attendance: staff can mark own-team attendance? keep OM write
do $$
begin
perform public.app_policy('attendance select','app_staff_attendance','SELECT',
  'public.is_clinic_member()',null);
perform public.app_policy('attendance write om','app_staff_attendance','ALL',
  'public.app_has_role(array[''owner'',''manager''])',
  'public.app_has_role(array[''owner'',''manager''])');
end $$;

-- ============================================================
-- CLINICAL (owner/manager/staff — receptionist excluded)
-- ============================================================
do $$
declare t text;
begin
  foreach t in array array[
    'app_consultations','app_patient_treatments','app_treatment_images',
    'app_follow_ups','app_patient_consents','app_prescriptions',
    'app_prescription_items','app_consent_records','app_consent_signatures'
  ] loop
    perform public.app_policy(t||' select',''||t,'SELECT',
      'public.app_has_role(array[''owner'',''manager'',''staff''])',null);
    perform public.app_policy(t||' insert',''||t,'INSERT',null,
      'public.app_has_role(array[''owner'',''manager'',''staff''])');
    perform public.app_policy(t||' update',''||t,'UPDATE',
      'public.app_has_role(array[''owner'',''manager'',''staff''])',
      'public.app_has_role(array[''owner'',''manager'',''staff''])');
  end loop;
end $$;

-- ============================================================
-- BILLING (all members collect; OM-only adjustments)
-- ============================================================
do $$
declare t text;
begin
  foreach t in array array[
    'app_invoices','app_invoice_items','app_payments','app_payment_allocations',
    'app_patient_advances','app_advance_applications'
  ] loop
    perform public.app_policy(t||' select',''||t,'SELECT','public.is_clinic_member()',null);
    perform public.app_policy(t||' insert',''||t,'INSERT',null,'public.is_clinic_member()');
    perform public.app_policy(t||' update',''||t,'UPDATE',
      'public.is_clinic_member()','public.is_clinic_member()');
  end loop;
end $$;

-- refunds & credit notes: owner/manager only (financial adjustments)
do $$
declare t text;
begin
  foreach t in array array[
    'app_refunds','app_credit_notes','app_credit_note_applications'
  ] loop
    perform public.app_policy(t||' select',''||t,'SELECT',
      'public.app_has_role(array[''owner'',''manager'',''staff''])',null);
    perform public.app_policy(t||' write om',''||t,'ALL',
      'public.app_has_role(array[''owner'',''manager''])',
      'public.app_has_role(array[''owner'',''manager''])');
  end loop;
end $$;

-- expenses: all members read+create, OM edits/archives/deletes
do $$
begin
perform public.app_policy('expenses select','app_expenses','SELECT',
  'public.is_clinic_member()',null);
perform public.app_policy('expenses insert','app_expenses','INSERT',null,
  'public.is_clinic_member()');
perform public.app_policy('expenses update om','app_expenses','UPDATE',
  'public.app_has_role(array[''owner'',''manager''])',
  'public.app_has_role(array[''owner'',''manager''])');
perform public.app_policy('expenses delete om','app_expenses','DELETE',
  'public.app_has_role(array[''owner'',''manager''])',null);
end $$;

-- ============================================================
-- INVENTORY (OMS operate stock; OM controls purchasing & assets)
-- ============================================================
do $$
declare t text;
begin
  -- stock catalogue: OMS read+write
  foreach t in array array[
    'app_products','app_inventory_batches','app_inventory_transfers',
    'app_inventory_transactions','app_consumption_records'
  ] loop
    perform public.app_policy(t||' select',''||t,'SELECT',
      'public.app_has_role(array[''owner'',''manager'',''staff''])',null);
    perform public.app_policy(t||' insert',''||t,'INSERT',null,
      'public.app_has_role(array[''owner'',''manager'',''staff''])');
    perform public.app_policy(t||' update',''||t,'UPDATE',
      'public.app_has_role(array[''owner'',''manager'',''staff''])',
      'public.app_has_role(array[''owner'',''manager'',''staff''])');
  end loop;
end $$;

-- stock_movements: append-only ledger — insert OMS, never update/delete
do $$
begin
perform public.app_policy('movements select','app_stock_movements','SELECT',
  'public.app_has_role(array[''owner'',''manager'',''staff''])',null);
perform public.app_policy('movements insert','app_stock_movements','INSERT',null,
  'public.app_has_role(array[''owner'',''manager'',''staff''])');
end $$;

-- consumption items: OMS manage template lines
do $$
begin
perform public.app_policy('consumption_items write','app_consumption_items','ALL',
  'public.app_has_role(array[''owner'',''manager'',''staff''])',
  'public.app_has_role(array[''owner'',''manager'',''staff''])');
end $$;

-- purchasing & supplier finance: OM write, OMS read
do $$
begin
perform public.app_policy('po select','app_purchase_orders','SELECT',
  'public.app_has_role(array[''owner'',''manager'',''staff''])',null);
perform public.app_policy('po write om','app_purchase_orders','ALL',
  'public.app_has_role(array[''owner'',''manager''])',
  'public.app_has_role(array[''owner'',''manager''])');
perform public.app_policy('poi select','app_purchase_order_items','SELECT',
  'public.app_has_role(array[''owner'',''manager'',''staff''])',null);
perform public.app_policy('poi write om','app_purchase_order_items','ALL',
  'public.app_has_role(array[''owner'',''manager''])',
  'public.app_has_role(array[''owner'',''manager''])');
perform public.app_policy('gr select','app_goods_receipts','SELECT',
  'public.app_has_role(array[''owner'',''manager'',''staff''])',null);
perform public.app_policy('gr write om','app_goods_receipts','ALL',
  'public.app_has_role(array[''owner'',''manager''])',
  'public.app_has_role(array[''owner'',''manager''])');
perform public.app_policy('gri select','app_goods_receipt_items','SELECT',
  'public.app_has_role(array[''owner'',''manager'',''staff''])',null);
perform public.app_policy('gri write om','app_goods_receipt_items','ALL',
  'public.app_has_role(array[''owner'',''manager''])',
  'public.app_has_role(array[''owner'',''manager''])');
perform public.app_policy('suppliers write om','app_suppliers','ALL',
  'public.app_has_role(array[''owner'',''manager''])',
  'public.app_has_role(array[''owner'',''manager''])');
-- suppliers select: OMS only (receptionist excluded from supplier data)
perform public.app_policy('suppliers select oms','app_suppliers','SELECT',
  'public.app_has_role(array[''owner'',''manager'',''staff''])',null);
perform public.app_policy('icats write om','app_inventory_categories','ALL',
  'public.app_has_role(array[''owner'',''manager''])',
  'public.app_has_role(array[''owner'',''manager''])');
perform public.app_policy('locs write om','app_inventory_locations','ALL',
  'public.app_has_role(array[''owner'',''manager''])',
  'public.app_has_role(array[''owner'',''manager''])');
end $$;

-- equipment: costs restricted — OM write, OMS read
do $$
begin
perform public.app_policy('assets select','app_equipment_assets','SELECT',
  'public.app_has_role(array[''owner'',''manager'',''staff''])',null);
perform public.app_policy('assets write om','app_equipment_assets','ALL',
  'public.app_has_role(array[''owner'',''manager''])',
  'public.app_has_role(array[''owner'',''manager''])');
perform public.app_policy('maint select','app_equipment_maintenance','SELECT',
  'public.app_has_role(array[''owner'',''manager'',''staff''])',null);
perform public.app_policy('maint write om','app_equipment_maintenance','ALL',
  'public.app_has_role(array[''owner'',''manager''])',
  'public.app_has_role(array[''owner'',''manager''])');
perform public.app_policy('edocs select','app_equipment_documents','SELECT',
  'public.app_has_role(array[''owner'',''manager'',''staff''])',null);
perform public.app_policy('edocs write om','app_equipment_documents','ALL',
  'public.app_has_role(array[''owner'',''manager''])',
  'public.app_has_role(array[''owner'',''manager''])');
end $$;

-- ============================================================
-- AUDIT & SYNC METADATA
-- ============================================================
-- audit_logs: members may append (the app writes them), only OM reads,
-- nobody updates/deletes.
do $$
begin
perform public.app_policy('audit insert','app_audit_logs','INSERT',null,
  'public.is_clinic_member()');
perform public.app_policy('audit select om','app_audit_logs','SELECT',
  'public.app_has_role(array[''owner'',''manager''])',null);

-- devices & sync runs: any member may register/report its own device
perform public.app_policy('devices write members','app_devices','ALL',
  'public.is_clinic_member()','public.is_clinic_member()');
perform public.app_policy('sync_runs write members','app_sync_runs','ALL',
  'public.is_clinic_member()','public.is_clinic_member()');
perform public.app_policy('checkpoints write members','app_sync_checkpoints','ALL',
  'public.is_clinic_member()','public.is_clinic_member()');
end $$;

-- ============================================================
-- GRANTS — explicit privileges so the schema works regardless of
-- who applies it. RLS (above) remains the real access gate; these
-- grants only make the tables reachable by the API roles at all.
-- anon gets INSERT on public.appointments for the website booking
-- fallback path; SELECT stays member-only via RLS.
-- ============================================================
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on all tables in schema public
  to authenticated, service_role;
grant insert on public.appointments to anon;
grant usage on all sequences in schema public
  to authenticated, service_role;

-- ============================================================
-- STORAGE — private clinic-files bucket
-- Members read/write objects; paths are namespaced by category so a
-- staff member cannot guess another bucket. Signed URLs are minted by
-- the desktop app; direct public access is impossible (bucket private).
-- ============================================================
drop policy if exists "clinic files read" on storage.objects;
create policy "clinic files read" on storage.objects
  for select using (
    bucket_id = 'clinic-files' and public.is_clinic_member());

drop policy if exists "clinic files insert" on storage.objects;
create policy "clinic files insert" on storage.objects
  for insert with check (
    bucket_id = 'clinic-files'
    and public.app_has_role(array['owner','manager','staff']));

drop policy if exists "clinic files update" on storage.objects;
create policy "clinic files update" on storage.objects
  for update using (
    bucket_id = 'clinic-files' and public.is_clinic_member())
  with check (bucket_id = 'clinic-files' and public.is_clinic_member());

drop policy if exists "clinic files delete" on storage.objects;
create policy "clinic files delete" on storage.objects
  for delete using (
    bucket_id = 'clinic-files'
    and public.app_has_role(array['owner','manager']));
