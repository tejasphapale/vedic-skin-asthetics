-- =====================================================================
-- 0004 — Billing & financial schema (desktop app mirror)
-- Depends on: 0003_clinic_core.sql
-- Monetary columns numeric(14,2). All money math stays in the desktop
-- main process (integer paise); the cloud is a replica, not a ledger
-- that recomputes balances.
-- =====================================================================

create table if not exists public.app_invoices (
  id text primary key,
  invoice_number text not null unique,
  patient_id text references public.app_patients(id) on delete set null,
  patient_name text not null,
  patient_mobile text default '',
  doctor_id text references public.app_doctors(id) on delete set null,
  appointment_id text references public.app_appointments(id) on delete set null,
  subtotal numeric(14,2) not null default 0,
  discount numeric(14,2) not null default 0,
  discount_type text not null default 'fixed',
  discount_value numeric(14,2) not null default 0,
  tax_rate numeric(6,3) not null default 0,
  tax_label text not null default 'GST',
  cgst_rate numeric(6,3) not null default 0,
  sgst_rate numeric(6,3) not null default 0,
  igst_rate numeric(6,3) not null default 0,
  tax_amount numeric(14,2) not null default 0,
  total numeric(14,2) not null default 0,
  amount_paid numeric(14,2) not null default 0,
  status text not null default 'draft',
  issue_date text not null,
  due_date text,
  issued_by text,
  issued_at timestamptz,
  cancelled_at timestamptz,
  cancelled_by text,
  cancel_reason text not null default '',
  overdue_at timestamptz,
  notes text default '',
  cloud_id text,
  sync_version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists app_invoices_patient_idx on public.app_invoices(patient_id);
create index if not exists app_invoices_status_idx on public.app_invoices(status);
create index if not exists app_invoices_issue_idx on public.app_invoices(issue_date);

create table if not exists public.app_invoice_items (
  id text primary key,
  invoice_id text not null references public.app_invoices(id) on delete cascade,
  item_type text not null default 'service',
  description text not null,
  quantity double precision not null default 1,
  unit_price numeric(14,2) not null default 0,
  tax_rate numeric(6,3) not null default 0,
  discount numeric(14,2) not null default 0,
  total numeric(14,2) not null default 0,
  treatment_id text,
  product_id text,
  patient_treatment_id text,
  created_at timestamptz not null default now()
);
create index if not exists app_ii_invoice_idx on public.app_invoice_items(invoice_id);

create table if not exists public.app_payments (
  id text primary key,
  invoice_id text references public.app_invoices(id) on delete set null,
  patient_id text references public.app_patients(id) on delete set null,
  receipt_number text unique,
  amount numeric(14,2) not null,
  method text not null default 'cash',
  method_detail text not null default '',
  card_last4 text not null default '',
  reference text default '',
  is_advance integer not null default 0,
  collected_by text,
  paid_at timestamptz not null,
  status text not null default 'completed',
  notes text default '',
  cloud_id text,
  sync_version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists app_payments_invoice_idx on public.app_payments(invoice_id);
create index if not exists app_payments_patient_idx on public.app_payments(patient_id);
create index if not exists app_payments_paid_idx on public.app_payments(paid_at);

-- one payment → many invoices
create table if not exists public.app_payment_allocations (
  id text primary key,
  payment_id text not null references public.app_payments(id) on delete cascade,
  invoice_id text not null references public.app_invoices(id) on delete cascade,
  amount numeric(14,2) not null,
  allocated_at timestamptz not null default now(),
  created_by text,
  created_at timestamptz not null default now(),
  unique (payment_id, invoice_id)
);
create index if not exists app_pa_invoice_idx on public.app_payment_allocations(invoice_id);

create table if not exists public.app_patient_advances (
  id text primary key,
  patient_id text not null references public.app_patients(id) on delete cascade,
  payment_id text references public.app_payments(id) on delete set null,
  amount numeric(14,2) not null,
  applied_amount numeric(14,2) not null default 0,
  status text not null default 'available',
  notes text not null default '',
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists app_adv_patient_idx on public.app_patient_advances(patient_id);

create table if not exists public.app_advance_applications (
  id text primary key,
  advance_id text not null references public.app_patient_advances(id) on delete cascade,
  invoice_id text not null references public.app_invoices(id) on delete cascade,
  amount numeric(14,2) not null,
  applied_at timestamptz not null default now(),
  created_by text,
  unique (advance_id, invoice_id, applied_at)
);
create index if not exists app_aa_invoice_idx on public.app_advance_applications(invoice_id);

-- Financial rows are immutable history: no UPDATE/DELETE policies are
-- granted to members in 0007_rls.sql except owner-level corrections via
-- the conflict-review flow. Refunds/credit notes are the adjustment path.
create table if not exists public.app_refunds (
  id text primary key,
  refund_number text unique,
  payment_id text not null references public.app_payments(id) on delete restrict,
  invoice_id text references public.app_invoices(id) on delete set null,
  patient_id text not null references public.app_patients(id) on delete cascade,
  amount numeric(14,2) not null,
  method text not null default 'cash',
  reason text not null default '',
  status text not null default 'completed',
  processed_by text,
  refunded_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists app_ref_payment_idx on public.app_refunds(payment_id);

create table if not exists public.app_credit_notes (
  id text primary key,
  credit_note_number text unique,
  invoice_id text not null references public.app_invoices(id) on delete cascade,
  patient_id text not null references public.app_patients(id) on delete cascade,
  amount numeric(14,2) not null,
  reason text not null default '',
  status text not null default 'issued',
  issued_by text,
  issued_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists app_cn_invoice_idx on public.app_credit_notes(invoice_id);

create table if not exists public.app_credit_note_applications (
  id text primary key,
  credit_note_id text not null references public.app_credit_notes(id) on delete cascade,
  invoice_id text not null references public.app_invoices(id) on delete cascade,
  amount numeric(14,2) not null,
  applied_at timestamptz not null default now(),
  unique (credit_note_id, invoice_id)
);

-- ---------- vendors & expenses ----------
create table if not exists public.app_vendors (
  id text primary key,
  name text not null,
  contact_person text not null default '',
  mobile text not null default '',
  email text not null default '',
  address text not null default '',
  gstin text not null default '',
  notes text not null default '',
  is_active integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.app_expense_categories (
  id text primary key,
  name text not null unique,
  is_active integer not null default 1,
  created_at timestamptz not null default now()
);

insert into public.app_expense_categories (id, name) values
  ('ec-rent','Rent'),('ec-electricity','Electricity'),('ec-water','Water'),
  ('ec-internet','Internet'),('ec-salaries','Staff Salaries'),
  ('ec-doctor-payments','Doctor Payments'),('ec-equipment','Equipment'),
  ('ec-medical-supplies','Medical Supplies'),('ec-maintenance','Maintenance'),
  ('ec-marketing','Marketing'),('ec-software','Software Subscriptions'),
  ('ec-other','Other Expenses')
on conflict (id) do nothing;

create table if not exists public.app_expenses (
  id text primary key,
  category text not null default 'other',
  category_id text references public.app_expense_categories(id) on delete set null,
  vendor_id text references public.app_vendors(id) on delete set null,
  vendor_name text not null default '',
  description text not null,
  amount numeric(14,2) not null,
  tax_amount numeric(14,2) not null default 0,
  expense_date text not null,
  payment_method text default 'cash',
  attachment_path text,
  status text not null default 'active',
  notes text default '',
  created_by text,
  updated_by text,
  cloud_id text,
  sync_version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists app_expenses_date_idx on public.app_expenses(expense_date);
create index if not exists app_expenses_status_idx on public.app_expenses(status, expense_date);
