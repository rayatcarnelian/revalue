-- ReValue / Yes Sales — PostgreSQL & Supabase schema blueprint (prepared for future activation)
-- Pre-launch note: the local prototype uses LocalDemoRepository and does not connect to a live database.

create table if not exists sellers (
  id text primary key,
  is_demo boolean not null default true,
  business_name text not null,
  business_type text not null,
  area text not null,
  contact_name text not null,
  contact_email text,
  contact_phone text,
  authorization_status text not null,
  ownership_review_status text not null,
  preferred_route text not null,
  clearance_deadline date,
  notes text not null default '',
  created_at date not null default current_date
);

create table if not exists assets (
  id text primary key,
  is_demo boolean not null default true,
  slug text unique not null,
  seller_id text not null references sellers(id),
  category text not null,
  title text not null,
  subtitle text not null,
  manufacturer text,
  model text,
  material text,
  quantity integer not null check (quantity > 0),
  unit_label text not null,
  asking_price_myr integer not null check (asking_price_myr >= 0),
  unit_price_myr integer,
  seller_minimum_myr integer,
  price_basis text not null,
  area text not null,
  condition text not null,
  condition_notes text not null default '',
  known_defects jsonb not null default '[]'::jsonb,
  description text not null,
  specifications jsonb not null default '[]'::jsonb,
  dimensions jsonb not null,
  fulfilment jsonb not null,
  availability text not null,
  clearance_deadline date,
  photo_evidence text not null,
  inspection text not null,
  listing_status text not null default 'draft',
  internal_notes text not null default '',
  updated_at date not null default current_date
);

create table if not exists inquiries (
  id text primary key,
  is_demo boolean not null default true,
  kind text not null,
  asset_id text references assets(id),
  collection_id text,
  name text not null,
  business_name text not null,
  email text not null,
  phone text not null,
  preferred_contact text not null,
  quantity integer,
  message text not null,
  status text not null default 'submitted',
  created_at timestamptz not null default now()
);

-- Row Level Security: block anonymous access to private tables; expose only approved public projections.
alter table sellers enable row level security;
alter table assets enable row level security;
alter table inquiries enable row level security;

-- Public read policy is intentionally restricted to approved/published records via a security-definer view
-- so columns like seller_minimum_myr and internal_notes can never be selected by anon clients.
create or replace view public_listings_view as
select
  id, is_demo, slug, category, title, subtitle, manufacturer, model, material,
  quantity, unit_label, asking_price_myr, unit_price_myr, price_basis, area,
  condition, condition_notes, known_defects, description, specifications,
  dimensions, fulfilment, availability, clearance_deadline, photo_evidence,
  inspection, updated_at
from assets
where listing_status = 'published';
