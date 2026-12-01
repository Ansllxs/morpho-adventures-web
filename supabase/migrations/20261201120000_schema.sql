-- Morpho Adventures schema.
-- One tour record, with English and Spanish content in translation tables.
-- Apply with the Supabase CLI or the SQL editor. Do not run this against an
-- unidentified remote database.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id text primary key,
  slug text not null unique,
  sort_order integer not null default 0,
  image_local_source text,
  image_storage_path text,
  image_position text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint categories_id_format check (id ~ '^[a-z0-9-]+$'),
  constraint categories_slug_format check (slug ~ '^[a-z0-9-]+$')
);

create table public.category_translations (
  category_id text not null references public.categories (id) on delete restrict,
  language text not null,
  name text not null,
  home_label text not null,
  description text,
  alt_text text,
  primary key (category_id, language),
  constraint category_translations_language check (language in ('en', 'es')),
  constraint category_translations_name_not_blank check (length(btrim(name)) > 0),
  constraint category_translations_label_not_blank check (length(btrim(home_label)) > 0)
);

create table public.tours (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category_id text not null references public.categories (id) on delete restrict,
  currency text not null default 'USD',
  status text not null default 'draft',
  featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tours_slug_format check (slug ~ '^[a-z0-9-]+$'),
  constraint tours_currency_usd check (currency = 'USD'),
  constraint tours_status check (status in ('draft', 'published'))
);

create table public.tour_translations (
  tour_id uuid not null references public.tours (id) on delete cascade,
  language text not null,
  name text not null,
  summary text not null,
  description text,
  bring text,
  location text,
  duration text,
  difficulty text,
  minimum_age text,
  minimum_group_size text,
  transportation text,
  meals text,
  recommendations text,
  important text,
  schedule text,
  departure_times text[] not null default '{}',
  highlights text[] not null default '{}',
  included text[] not null default '{}',
  excluded text[] not null default '{}',
  what_to_bring text[] not null default '{}',
  requirements text[] not null default '{}',
  primary key (tour_id, language),
  constraint tour_translations_language check (language in ('en', 'es')),
  constraint tour_translations_name_not_blank check (length(btrim(name)) > 0),
  constraint tour_translations_summary_not_blank check (length(btrim(summary)) > 0)
);

create table public.tour_itinerary_items (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references public.tours (id) on delete cascade,
  language text not null,
  sort_order integer not null,
  title text not null,
  detail text,
  constraint tour_itinerary_language check (language in ('en', 'es')),
  constraint tour_itinerary_title_not_blank check (length(btrim(title)) > 0),
  constraint tour_itinerary_order unique (tour_id, language, sort_order)
);

create table public.tour_pricing (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references public.tours (id) on delete cascade,
  code text not null,
  amount numeric(10, 2) not null,
  sort_order integer not null default 0,
  constraint tour_pricing_code_not_blank check (length(btrim(code)) > 0),
  constraint tour_pricing_amount_positive check (amount > 0),
  constraint tour_pricing_code unique (tour_id, code)
);

create table public.tour_pricing_translations (
  pricing_id uuid not null references public.tour_pricing (id) on delete cascade,
  language text not null,
  label text not null,
  primary key (pricing_id, language),
  constraint tour_pricing_translations_language check (language in ('en', 'es')),
  constraint tour_pricing_translations_label_not_blank check (length(btrim(label)) > 0)
);

create table public.tour_images (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references public.tours (id) on delete cascade,
  role text not null,
  sort_order integer not null default 0,
  local_source text,
  storage_path text,
  object_position text,
  alt_en text,
  alt_es text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tour_images_role check (role in ('cover', 'gallery')),
  constraint tour_images_has_source check (local_source is not null or storage_path is not null)
);

create unique index tour_images_one_cover
  on public.tour_images (tour_id)
  where role = 'cover';

create unique index tour_images_local_source_key
  on public.tour_images (local_source)
  where local_source is not null;

create unique index tour_images_storage_path_key
  on public.tour_images (storage_path)
  where storage_path is not null;

create table public.tour_faqs (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references public.tours (id) on delete cascade,
  language text not null,
  sort_order integer not null,
  question text not null,
  answer text not null,
  constraint tour_faqs_language check (language in ('en', 'es')),
  constraint tour_faqs_question_not_blank check (length(btrim(question)) > 0),
  constraint tour_faqs_answer_not_blank check (length(btrim(answer)) > 0),
  constraint tour_faqs_order unique (tour_id, language, sort_order)
);

create table public.site_settings (
  id integer primary key default 1,
  whatsapp_number text not null,
  whatsapp_display text not null,
  instagram_handle text,
  instagram_url text,
  email text,
  location text not null,
  hours text,
  facebook_url text,
  updated_at timestamptz not null default now(),
  constraint site_settings_singleton check (id = 1),
  constraint site_settings_whatsapp_digits check (whatsapp_number ~ '^[0-9]{8,15}$')
);

create index tours_category_id_idx on public.tours (category_id);
create index tours_status_idx on public.tours (status);
create index tour_translations_language_idx on public.tour_translations (language);
create index tour_images_tour_sort_idx on public.tour_images (tour_id, sort_order);
create index tour_pricing_tour_idx on public.tour_pricing (tour_id, sort_order);
create index tour_faqs_tour_idx on public.tour_faqs (tour_id, language, sort_order);
create index tour_itinerary_tour_idx on public.tour_itinerary_items (tour_id, language, sort_order);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger categories_set_updated_at
before update on public.categories
for each row execute function public.set_updated_at();

create trigger tours_set_updated_at
before update on public.tours
for each row execute function public.set_updated_at();

create trigger tour_images_set_updated_at
before update on public.tour_images
for each row execute function public.set_updated_at();

create trigger site_settings_set_updated_at
before update on public.site_settings
for each row execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select profiles.is_admin from public.profiles where profiles.id = auth.uid()),
    false
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create or replace function public.protect_admin_flag()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return new;
  end if;

  if new.is_admin is distinct from old.is_admin then
    if not public.is_admin() then
      raise exception 'administrator privileges cannot be changed here';
    end if;

    if auth.uid() = new.id then
      raise exception 'administrators cannot change their own privileges';
    end if;
  end if;

  return new;
end;
$$;

create trigger profiles_protect_admin_flag
before update on public.profiles
for each row execute function public.protect_admin_flag();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, is_admin)
  values (new.id, new.email, false)
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

grant usage on schema public to anon, authenticated;

grant select on public.categories to anon, authenticated;
grant select on public.category_translations to anon, authenticated;
grant select on public.tours to anon, authenticated;
grant select on public.tour_translations to anon, authenticated;
grant select on public.tour_itinerary_items to anon, authenticated;
grant select on public.tour_pricing to anon, authenticated;
grant select on public.tour_pricing_translations to anon, authenticated;
grant select on public.tour_images to anon, authenticated;
grant select on public.tour_faqs to anon, authenticated;
grant select on public.site_settings to anon, authenticated;

grant select on public.profiles to authenticated;

grant insert, update, delete on public.categories to authenticated;
grant insert, update, delete on public.category_translations to authenticated;
grant insert, update, delete on public.tours to authenticated;
grant insert, update, delete on public.tour_translations to authenticated;
grant insert, update, delete on public.tour_itinerary_items to authenticated;
grant insert, update, delete on public.tour_pricing to authenticated;
grant insert, update, delete on public.tour_pricing_translations to authenticated;
grant insert, update, delete on public.tour_images to authenticated;
grant insert, update, delete on public.tour_faqs to authenticated;
grant insert, update on public.site_settings to authenticated;
grant update (is_admin) on public.profiles to authenticated;
