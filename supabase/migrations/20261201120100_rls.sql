-- Row Level Security. Public visitors read published content only.
-- Management requires public.is_admin(). A signed-in user is not an administrator
-- unless profiles.is_admin is true, and that flag cannot be self-granted.

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.category_translations enable row level security;
alter table public.tours enable row level security;
alter table public.tour_translations enable row level security;
alter table public.tour_itinerary_items enable row level security;
alter table public.tour_pricing enable row level security;
alter table public.tour_pricing_translations enable row level security;
alter table public.tour_images enable row level security;
alter table public.tour_faqs enable row level security;
alter table public.site_settings enable row level security;

alter table public.profiles force row level security;
alter table public.categories force row level security;
alter table public.category_translations force row level security;
alter table public.tours force row level security;
alter table public.tour_translations force row level security;
alter table public.tour_itinerary_items force row level security;
alter table public.tour_pricing force row level security;
alter table public.tour_pricing_translations force row level security;
alter table public.tour_images force row level security;
alter table public.tour_faqs force row level security;
alter table public.site_settings force row level security;

create or replace function public.tour_is_visible(target uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.tours
    where tours.id = target
      and tours.status = 'published'
  );
$$;

revoke all on function public.tour_is_visible(uuid) from public;
grant execute on function public.tour_is_visible(uuid) to anon, authenticated;

create policy profiles_select_self_or_admin
on public.profiles
for select
to authenticated
using (id = auth.uid() or public.is_admin());

create policy profiles_update_admin
on public.profiles
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy categories_public_select
on public.categories
for select
to anon, authenticated
using (true);

create policy categories_admin_write
on public.categories
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy category_translations_public_select
on public.category_translations
for select
to anon, authenticated
using (true);

create policy category_translations_admin_write
on public.category_translations
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy tours_public_select
on public.tours
for select
to anon, authenticated
using (status = 'published' or public.is_admin());

create policy tours_admin_write
on public.tours
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy tour_translations_select
on public.tour_translations
for select
to anon, authenticated
using (public.tour_is_visible(tour_id) or public.is_admin());

create policy tour_translations_admin_write
on public.tour_translations
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy tour_itinerary_select
on public.tour_itinerary_items
for select
to anon, authenticated
using (public.tour_is_visible(tour_id) or public.is_admin());

create policy tour_itinerary_admin_write
on public.tour_itinerary_items
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy tour_pricing_select
on public.tour_pricing
for select
to anon, authenticated
using (public.tour_is_visible(tour_id) or public.is_admin());

create policy tour_pricing_admin_write
on public.tour_pricing
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy tour_pricing_translations_select
on public.tour_pricing_translations
for select
to anon, authenticated
using (
  public.is_admin()
  or exists (
    select 1
    from public.tour_pricing
    where tour_pricing.id = tour_pricing_translations.pricing_id
      and public.tour_is_visible(tour_pricing.tour_id)
  )
);

create policy tour_pricing_translations_admin_write
on public.tour_pricing_translations
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy tour_images_select
on public.tour_images
for select
to anon, authenticated
using (public.tour_is_visible(tour_id) or public.is_admin());

create policy tour_images_admin_write
on public.tour_images
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy tour_faqs_select
on public.tour_faqs
for select
to anon, authenticated
using (public.tour_is_visible(tour_id) or public.is_admin());

create policy tour_faqs_admin_write
on public.tour_faqs
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy site_settings_public_select
on public.site_settings
for select
to anon, authenticated
using (true);

create policy site_settings_admin_write
on public.site_settings
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());
