-- ============================================================================
-- 360 Management (Pvt) Ltd. — Complete Supabase Database & Storage Schema
-- Target Project: https://sxcjzmturppwznspfeti.supabase.co
-- Storage Bucket: 360 (Public)
-- Run this SQL once inside Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Global CMS Settings (Hero, Watch Story, Who We Are, Red Stats Bar,
--    WhatsApp Bubbles, Contact Info, Socials, Page Heroes, Enquiry Form Config)
create table if not exists public.cms_settings (
  id text primary key default 'global',
  settings jsonb not null,
  updated_at timestamptz not null default now()
);

-- 2. Brand Categories (Dynamic categorization for Ecosystem Brands)
create table if not exists public.brand_categories (
  id text primary key,
  slug text unique not null,
  label text not null,
  display_order integer not null default 1,
  created_at timestamptz not null default now()
);

-- 3. Ecosystem Brands (Full brand details, logos, hero banner, gallery & SEO)
create table if not exists public.brands (
  id text primary key,
  slug text unique not null,
  name text not null,
  card_title text not null,
  card_subtitle text not null,
  short_category text not null,
  brand_group text not null default 'corporate',
  category_id text references public.brand_categories(id) on delete set null,
  tagline text not null default '',
  summary text not null default '',
  overview text not null default '',
  capabilities jsonb not null default '[]'::jsonb,
  key_outcomes jsonb not null default '[]'::jsonb,
  ideal_for jsonb not null default '[]'::jsonb,
  accent_tint text not null default '#E51B2A',
  logo_light_url text,
  logo_dark_url text,
  banner_image_url text,
  banner_image_alt text,
  banner_focal_point text default 'object-center',
  gallery jsonb not null default '[]'::jsonb,
  seo jsonb not null default '{}'::jsonb,
  display_order integer not null default 1,
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

-- 4. News Categories (Dynamic filter tabs on /news)
create table if not exists public.news_categories (
  id text primary key,
  slug text unique not null,
  label text unique not null,
  display_order integer not null default 1,
  created_at timestamptz not null default now()
);

-- 5. News Articles (Custom URL slug, cover image, gallery, highlights & SEO)
create table if not exists public.news_articles (
  id text primary key,
  slug text unique not null,
  title text not null,
  category text not null,
  division_name text not null default '360 Management',
  brand_id text not null default '360',
  published_at text not null,
  published_label text not null default 'Official Group Briefing',
  read_time text not null default '3 min read',
  is_sample_entry boolean not null default false,
  is_published boolean not null default true,
  cover_image_url text,
  cover_image_alt text,
  cover_focal_point text default 'object-center',
  short_intro text not null default '',
  content jsonb not null default '[]'::jsonb,
  key_highlights jsonb not null default '[]'::jsonb,
  gallery jsonb not null default '[]'::jsonb,
  related_slugs jsonb not null default '[]'::jsonb,
  seo jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 6. Clients (Logo upload or wordmark)
create table if not exists public.clients (
  id text primary key,
  slug text unique not null,
  name text not null,
  subtitle text,
  accent_color text not null default '#1c4779',
  logo_url text,
  website_url text,
  display_order integer not null default 1,
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

-- 7. Client Feedbacks / Testimonials
create table if not exists public.feedbacks (
  id text primary key,
  company text not null,
  quote text not null,
  author text not null,
  role text not null default 'Client Partner',
  initials text not null default 'CM',
  avatar_url text,
  display_order integer not null default 1,
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

-- 8. Page-Level SEO Overrides
create table if not exists public.page_seo (
  id text primary key,
  route_path text unique not null,
  page_label text not null,
  meta_title text,
  meta_description text,
  og_title text,
  og_description text,
  og_image_url text,
  keywords text,
  canonical_path text,
  robots text default 'index, follow',
  updated_at timestamptz not null default now()
);

-- 9. Corporate Enquiries (Manageable + Excel Exportable)
create table if not exists public.corporate_enquiries (
  id text primary key,
  reference_id text unique not null,
  full_name text not null,
  company_name text not null,
  corporate_email text not null,
  phone_number text default '',
  interested_service text not null,
  message text not null,
  status text not null default 'new',
  notes text not null default '',
  source text not null default '360-management-web',
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- Row-Level Security (RLS) Policies (PostgreSQL-safe idempotent setup)
-- Public website can READ active content and INSERT enquiries;
-- Admin mutations run securely via the backend server using SUPABASE_SECRET_KEY.
-- ============================================================================
alter table public.cms_settings enable row level security;
alter table public.brand_categories enable row level security;
alter table public.brands enable row level security;
alter table public.news_categories enable row level security;
alter table public.news_articles enable row level security;
alter table public.clients enable row level security;
alter table public.feedbacks enable row level security;
alter table public.page_seo enable row level security;
alter table public.corporate_enquiries enable row level security;

drop policy if exists "Public read cms_settings" on public.cms_settings;
create policy "Public read cms_settings" on public.cms_settings for select using (true);

drop policy if exists "Public read brand_categories" on public.brand_categories;
create policy "Public read brand_categories" on public.brand_categories for select using (true);

drop policy if exists "Public read active brands" on public.brands;
create policy "Public read active brands" on public.brands for select using (is_active = true);

drop policy if exists "Public read news_categories" on public.news_categories;
create policy "Public read news_categories" on public.news_categories for select using (true);

drop policy if exists "Public read published news" on public.news_articles;
create policy "Public read published news" on public.news_articles for select using (is_published = true);

drop policy if exists "Public read active clients" on public.clients;
create policy "Public read active clients" on public.clients for select using (is_active = true);

drop policy if exists "Public read active feedbacks" on public.feedbacks;
create policy "Public read active feedbacks" on public.feedbacks for select using (is_active = true);

drop policy if exists "Public read page_seo" on public.page_seo;
create policy "Public read page_seo" on public.page_seo for select using (true);

drop policy if exists "Public insert enquiries" on public.corporate_enquiries;
create policy "Public insert enquiries" on public.corporate_enquiries for insert with check (true);

-- 10. Private CMS Admin Credential Store (RLS enabled, server-only access via SUPABASE_SECRET_KEY)
create table if not exists public.cms_admin_auth (
  id text primary key default 'primary',
  email text not null,
  password_hash text not null,
  salt text not null,
  claimed_at timestamptz not null default now()
);

alter table public.cms_admin_auth enable row level security;

-- ============================================================================
-- Supabase Storage Bucket "360" (Public Read for Site Images, Logos & Uploads)
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('360', '360', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read 360 bucket" on storage.objects;
create policy "Public read 360 bucket"
  on storage.objects for select
  using (bucket_id = '360');
