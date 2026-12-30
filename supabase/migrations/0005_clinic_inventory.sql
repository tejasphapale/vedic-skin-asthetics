-- =====================================================================
-- 0005 — Inventory, procurement, equipment & consent schema
-- Depends on: 0004_clinic_billing.sql
-- =====================================================================

create table if not exists public.app_inventory_categories (
  id text primary key,
  name text not null unique,
  description text not null default '',
  is_active integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
insert into public.app_inventory_categories (id, name) values
  ('icat-skincare','Skincare Products'),('icat-consumables','Medical Consumables'),
  ('icat-treatment','Treatment Supplies'),('icat-medicines','Medicines'),
  ('icat-cleaning','Cleaning Supplies'),('icat-ppe','Protective Equipment'),
  ('icat-cosmetic','Cosmetic Products'),('icat-general','General Clinic Supplies'),
  ('icat-other','Other')
on conflict (id) do nothing;

create table if not exists public.app_inventory_locations (
  id text primary key,
  name text not null unique,
  description text not null default '',
  is_active integer not null default 1,
  created_at timestamptz not null default now()
);
insert into public.app_inventory_locations (id, name) values
  ('loc-main','Main Store'),('loc-treatment','Treatment Room'),('loc-front','Front Desk')
on conflict (id) do nothing;

-- ---------- products ----------
create table if not exists public.app_products (
  id text primary key,
  name text not null,
  sku text,
  barcode text,
  brand text not null default '',
  description text not null default '',
  image_path text,
  category text default 'skincare',
  category_id text references public.app_inventory_categories(id) on delete set null,
  unit text default 'piece',
  quantity double precision not null default 0,
  reorder_level double precision not null default 5,
  min_stock double precision not null default 0,
  max_stock double precision not null default 0,
  purchase_price numeric(14,2) not null default 0,
  selling_price numeric(14,2) not null default 0,
  supplier_id text,  -- FK added after app_suppliers exists (see below)
  location_id text references public.app_inventory_locations(id) on delete set null,
  expiry_date text,
  track_batches integer not null default 1,
  is_active integer not null default 1,
  is_archived integer not null default 0,
  cloud_id text,
  sync_version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists app_products_sku_idx on public.app_products(sku) where sku is not null and sku != '';
create index if not exists app_products_barcode_idx on public.app_products(barcode);

-- ---------- suppliers ----------
create table if not exists public.app_suppliers (
  id text primary key,
  name text not null,
  supplier_code text,
  category text not null default '',
  contact_person text default '',
  mobile text default '',
  email text default '',
  address text default '',
  gstin text not null default '',
  payment_terms text not null default '',
  notes text default '',
  is_active integer not null default 1,
  is_archived integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists app_suppliers_code_idx on public.app_suppliers(supplier_code) where supplier_code is not null and supplier_code != '';

-- NOTE: app_products references app_suppliers; Postgres allows forward
-- references only if the FK target exists at creation time, so the
-- supplier FK on app_products was declared before app_suppliers exists.
-- Fix by adding the FK constraint now (deferred-safe).
alter table public.app_products
  drop constraint if exists app_products_supplier_id_fkey;
alter table public.app_products
  add constraint app_products_supplier_id_fkey
  foreign key (supplier_id) references public.app_suppliers(id) on delete set null;

-- ---------- batches & stock ledger ----------
create table if not exists public.app_inventory_batches (
  id text primary key,
  product_id text not null references public.app_products(id) on delete cascade,
  batch_number text not null,
  supplier_id text references public.app_suppliers(id) on delete set null,
  purchase_order_id text,
  goods_receipt_id text,
  purchase_date text,
  mfg_date text,
  expiry_date text,
  quantity_received double precision not null default 0,
  quantity_available double precision not null default 0,
  purchase_cost numeric(14,2) not null default 0,
  location_id text references public.app_inventory_locations(id) on delete set null,
  status text not null default 'available',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (product_id, batch_number)
);
create index if not exists app_batches_product_idx on public.app_inventory_batches(product_id, status);
create index if not exists app_batches_expiry_idx on public.app_inventory_batches(expiry_date);

create table if not exists public.app_stock_movements (
  id text primary key,
  product_id text not null references public.app_products(id) on delete cascade,
  batch_id text references public.app_inventory_batches(id) on delete set null,
  movement_type text not null,
  quantity double precision not null,
  stock_before double precision not null,
  stock_after double precision not null,
  batch_before double precision,
  batch_after double precision,
  reference_type text not null default '',
  reference_id text not null default '',
  reason text not null default '',
  user_id text,
  created_at timestamptz not null default now()
);
create index if not exists app_movements_product_idx on public.app_stock_movements(product_id, created_at);
create index if not exists app_movements_ref_idx on public.app_stock_movements(reference_type, reference_id);

create table if not exists public.app_inventory_transfers (
  id text primary key,
  product_id text not null references public.app_products(id) on delete cascade,
  batch_id text references public.app_inventory_batches(id) on delete set null,
  quantity double precision not null,
  from_location_id text references public.app_inventory_locations(id) on delete set null,
  to_location_id text references public.app_inventory_locations(id) on delete set null,
  reason text not null default '',
  status text not null default 'completed',
  created_by text,
  created_at timestamptz not null default now()
);

-- legacy Phase-1 inventory_transactions (kept in sync for compatibility)
create table if not exists public.app_inventory_transactions (
  id text primary key,
  product_id text not null references public.app_products(id) on delete cascade,
  type text not null,
  quantity double precision not null,
  unit_price numeric(14,2) default 0,
  reference text default '',
  notes text default '',
  created_at timestamptz not null default now()
);

-- ---------- purchase orders & goods receipts ----------
create table if not exists public.app_purchase_orders (
  id text primary key,
  po_number text not null unique,
  supplier_id text not null references public.app_suppliers(id),
  status text not null default 'draft',
  order_date text not null,
  expected_date text,
  subtotal numeric(14,2) not null default 0,
  discount numeric(14,2) not null default 0,
  tax_amount numeric(14,2) not null default 0,
  delivery_charges numeric(14,2) not null default 0,
  total numeric(14,2) not null default 0,
  notes text not null default '',
  approved_by text,
  approved_at timestamptz,
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists app_po_supplier_idx on public.app_purchase_orders(supplier_id, status);

create table if not exists public.app_purchase_order_items (
  id text primary key,
  purchase_order_id text not null references public.app_purchase_orders(id) on delete cascade,
  product_id text not null references public.app_products(id),
  description text not null default '',
  quantity double precision not null,
  quantity_received double precision not null default 0,
  unit_price numeric(14,2) not null default 0,
  tax_rate numeric(6,3) not null default 0,
  discount numeric(14,2) not null default 0,
  total numeric(14,2) not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists app_poi_po_idx on public.app_purchase_order_items(purchase_order_id);

create table if not exists public.app_goods_receipts (
  id text primary key,
  receipt_number text not null unique,
  purchase_order_id text not null references public.app_purchase_orders(id),
  supplier_id text not null references public.app_suppliers(id),
  supplier_invoice_ref text not null default '',
  received_at timestamptz not null,
  received_by text,
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.app_goods_receipt_items (
  id text primary key,
  goods_receipt_id text not null references public.app_goods_receipts(id) on delete cascade,
  purchase_order_item_id text not null references public.app_purchase_order_items(id),
  product_id text not null references public.app_products(id),
  quantity double precision not null,
  batch_number text not null default '',
  mfg_date text,
  expiry_date text,
  location_id text references public.app_inventory_locations(id) on delete set null,
  unit_cost numeric(14,2) not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists app_gri_receipt_idx on public.app_goods_receipt_items(goods_receipt_id);

-- ---------- treatment consumption ----------
create table if not exists public.app_consumption_templates (
  id text primary key,
  treatment_id text not null unique references public.app_treatments(id) on delete cascade,
  is_active integer not null default 1,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.app_consumption_items (
  id text primary key,
  template_id text not null references public.app_consumption_templates(id) on delete cascade,
  product_id text not null references public.app_products(id),
  quantity double precision not null,
  notes text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists app_tci_template_idx on public.app_consumption_items(template_id);

create table if not exists public.app_consumption_records (
  id text primary key,
  patient_treatment_id text not null references public.app_patient_treatments(id) on delete cascade,
  template_id text not null references public.app_consumption_templates(id),
  product_id text not null references public.app_products(id),
  batch_id text references public.app_inventory_batches(id) on delete set null,
  quantity double precision not null,
  unit_cost numeric(14,2) not null default 0,
  status text not null default 'confirmed',
  reversed_by text,
  reversed_at timestamptz,
  notes text not null default '',
  created_by text,
  created_at timestamptz not null default now()
);
create index if not exists app_tcr_pt_idx on public.app_consumption_records(patient_treatment_id, status);

-- ---------- equipment & assets ----------
create table if not exists public.app_equipment_assets (
  id text primary key,
  asset_code text not null unique,
  name text not null,
  category text not null default '',
  brand text not null default '',
  model text not null default '',
  serial_number text not null default '',
  purchase_date text,
  purchase_price numeric(14,2) not null default 0,
  supplier_id text references public.app_suppliers(id) on delete set null,
  warranty_expiry text,
  installation_date text,
  location text not null default '',
  condition_note text not null default '',
  status text not null default 'operational',
  notes text not null default '',
  is_active integer not null default 1,
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.app_equipment_maintenance (
  id text primary key,
  asset_id text not null references public.app_equipment_assets(id) on delete cascade,
  type text not null default 'service',
  scheduled_date text,
  performed_date text,
  description text not null default '',
  cost numeric(14,2) not null default 0,
  performed_by text not null default '',
  status text not null default 'scheduled',
  next_due_date text,
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists app_maint_asset_idx on public.app_equipment_maintenance(asset_id, status);

create table if not exists public.app_equipment_documents (
  id text primary key,
  asset_id text not null references public.app_equipment_assets(id) on delete cascade,
  kind text not null default 'document',
  file_path text not null,
  storage_path text,
  original_name text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now()
);

-- ---------- consent templates & records ----------
create table if not exists public.app_consent_templates (
  id text primary key,
  name text not null,
  treatment_id text references public.app_treatments(id) on delete set null,
  version integer not null default 1,
  body text not null default '',
  risks_text text not null default '',
  aftercare_text text not null default '',
  is_active integer not null default 1,
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.app_consent_records (
  id text primary key,
  patient_id text not null references public.app_patients(id) on delete cascade,
  treatment_id text references public.app_treatments(id) on delete set null,
  patient_treatment_id text references public.app_patient_treatments(id) on delete set null,
  template_id text references public.app_consent_templates(id) on delete set null,
  template_version integer not null default 0,
  status text not null default 'signed',
  patient_statement text not null default '',
  risks_text text not null default '',
  aftercare_text text not null default '',
  patient_ack_at timestamptz,
  doctor_ack_at timestamptz,
  doctor_ack_by text,
  signed_at timestamptz,
  withdrawn_at timestamptz,
  withdrawn_reason text not null default '',
  notes text not null default '',
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists app_consent_patient_idx on public.app_consent_records(patient_id, created_at);

create table if not exists public.app_consent_signatures (
  id text primary key,
  consent_record_id text not null references public.app_consent_records(id) on delete cascade,
  signer_role text not null,
  signer_name text not null default '',
  signature_path text,
  storage_path text,
  signed_at timestamptz not null default now(),
  ip_note text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists app_consent_sig_idx on public.app_consent_signatures(consent_record_id);
