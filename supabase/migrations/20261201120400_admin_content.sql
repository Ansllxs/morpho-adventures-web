-- Atomic administration saves.
-- Drafts may omit optional copy. Publication checks stay in the database.
-- Existing rows are not rewritten.

alter table public.tours alter column category_id drop not null;

alter table public.tours drop constraint if exists tours_published_requires_category;
alter table public.tours
  add constraint tours_published_requires_category
  check (status <> 'published' or category_id is not null);

alter table public.tour_translations drop constraint if exists tour_translations_name_not_blank;
alter table public.tour_translations drop constraint if exists tour_translations_summary_not_blank;

create or replace function public.admin_save_tour(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $function$
declare
  target uuid;
  next_slug text;
  next_status text;
  next_category text;
  next_featured boolean;
  next_sort integer;
  errors text[] := '{}';
  translation jsonb;
  price jsonb;
  image jsonb;
  kept_images uuid[] := '{}';
  removed_paths text[] := '{}';
  cover_count integer := 0;
  price_count integer := 0;
  language text;
  names jsonb := '{}'::jsonb;
  summaries jsonb := '{}'::jsonb;
  descriptions jsonb := '{}'::jsonb;
  amount_text text;
  price_code text;
  image_id uuid;
  image_path text;
  image_local text;
begin
  if auth.uid() is null or not public.is_admin() then
    return jsonb_build_object('ok', false, 'errors', jsonb_build_array('No tienes permiso para guardar tours.'));
  end if;

  begin
    target := nullif(payload->>'id', '')::uuid;
  exception when invalid_text_representation then
    return jsonb_build_object('ok', false, 'errors', jsonb_build_array('El identificador del tour no es válido.'));
  end;

  next_slug := btrim(coalesce(payload->>'slug', ''));
  next_status := coalesce(nullif(payload->>'status', ''), 'draft');
  next_category := nullif(btrim(coalesce(payload->>'category_id', '')), '');
  next_featured := coalesce((payload->>'featured')::boolean, false);

  if next_slug !~ '^[a-z0-9-]+$' then
    errors := errors || 'El slug solo puede usar letras minúsculas, números y guiones.';
  elsif exists (
    select 1 from public.tours
    where tours.slug = next_slug
      and (target is null or tours.id <> target)
  ) then
    errors := errors || 'Ese slug ya está en uso.';
  end if;

  if next_status not in ('draft', 'published') then
    errors := errors || 'El estado de publicación no es válido.';
  end if;

  if next_category is not null and not exists (
    select 1 from public.categories where categories.id = next_category
  ) then
    errors := errors || 'La categoría seleccionada no existe.';
  end if;

  for translation in
    select value from jsonb_array_elements(coalesce(payload->'translations', '[]'::jsonb))
  loop
    language := translation->>'language';
    if language in ('en', 'es') then
      names := names || jsonb_build_object(language, btrim(coalesce(translation->>'name', '')));
      summaries := summaries || jsonb_build_object(language, btrim(coalesce(translation->>'summary', '')));
      descriptions := descriptions || jsonb_build_object(language, btrim(coalesce(translation->>'description', '')));
    end if;

    if exists (
      select 1
      from jsonb_array_elements(coalesce(translation->'itinerary', '[]'::jsonb)) as item
      where length(btrim(coalesce(item->>'title', ''))) = 0
        and length(btrim(coalesce(item->>'detail', ''))) > 0
    ) then
      errors := errors || 'Cada parada del itinerario necesita un título.';
    end if;

    if exists (
      select 1
      from jsonb_array_elements(coalesce(translation->'faqs', '[]'::jsonb)) as item
      where (length(btrim(coalesce(item->>'question', ''))) = 0)
        <> (length(btrim(coalesce(item->>'answer', ''))) = 0)
    ) then
      errors := errors || 'Cada pregunta frecuente necesita pregunta y respuesta.';
    end if;
  end loop;

  for price in
    select value from jsonb_array_elements(coalesce(payload->'pricing', '[]'::jsonb))
  loop
    amount_text := btrim(coalesce(price->>'amount', ''));
    price_code := btrim(coalesce(price->>'code', ''));
    if amount_text !~ '^[0-9]+(\.[0-9]{1,2})?$' then
      errors := errors || 'El precio debe ser un número mayor que cero, con hasta dos decimales.';
    elsif amount_text::numeric <= 0 or amount_text::numeric > 99999999.99 then
      errors := errors || 'El precio debe ser un número mayor que cero, con hasta dos decimales.';
    elsif price_code !~ '^[a-z0-9-]+$' then
      errors := errors || 'Hay un identificador de precio no válido.';
    elsif length(btrim(coalesce(price->>'label_en', ''))) = 0
      or length(btrim(coalesce(price->>'label_es', ''))) = 0 then
      errors := errors || 'Cada precio necesita una etiqueta en español y otra en inglés.';
    else
      price_count := price_count + 1;
    end if;
  end loop;

  if exists (
    select 1
    from jsonb_array_elements(coalesce(payload->'pricing', '[]'::jsonb)) as item
    group by item->>'code'
    having count(*) > 1
  ) then
    errors := errors || 'Hay precios repetidos en el tour.';
  end if;

  for image in
    select value from jsonb_array_elements(coalesce(payload->'images', '[]'::jsonb))
  loop
    image_path := nullif(btrim(coalesce(image->>'storage_path', '')), '');
    image_local := nullif(btrim(coalesce(image->>'local_source', '')), '');
    if coalesce(image->>'id', '') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
      errors := errors || 'Hay una fotografía con un identificador no válido.';
    elsif image_path is null and image_local is null then
      errors := errors || 'Hay una fotografía sin archivo.';
    elsif coalesce(image->>'role', '') = 'cover' and image_path is not null then
      cover_count := cover_count + 1;
    end if;
  end loop;

  if cover_count > 1 then
    errors := errors || 'Solo puede haber una fotografía de portada.';
  end if;

  if next_status = 'published' then
    if coalesce(names->>'es', '') = '' then
      errors := errors || 'El nombre en español es obligatorio para publicar.';
    end if;
    if coalesce(names->>'en', '') = '' then
      errors := errors || 'El nombre en inglés es obligatorio para publicar.';
    end if;
    if coalesce(summaries->>'es', '') = '' then
      errors := errors || 'La descripción corta en español es obligatoria para publicar.';
    end if;
    if coalesce(summaries->>'en', '') = '' then
      errors := errors || 'La descripción corta en inglés es obligatoria para publicar.';
    end if;
    if coalesce(descriptions->>'es', '') = '' then
      errors := errors || 'La descripción completa en español es obligatoria para publicar.';
    end if;
    if coalesce(descriptions->>'en', '') = '' then
      errors := errors || 'La descripción completa en inglés es obligatoria para publicar.';
    end if;
    if next_category is null then
      errors := errors || 'Selecciona una categoría válida para publicar.';
    end if;
    if price_count < 1 then
      errors := errors || 'Agrega al menos un precio mayor que cero para publicar.';
    end if;
    if cover_count <> 1 then
      errors := errors || 'Sube una fotografía de portada para publicar.';
    end if;
  end if;

  if cardinality(errors) > 0 then
    return jsonb_build_object('ok', false, 'errors', to_jsonb(errors));
  end if;

  if target is not null and not exists (select 1 from public.tours where tours.id = target) then
    return jsonb_build_object('ok', false, 'errors', jsonb_build_array('Este tour ya no existe.'));
  end if;

  begin
    next_sort := nullif(payload->>'sort_order', '')::integer;
  exception when invalid_text_representation then
    next_sort := null;
  end;

  if target is null then
    if next_sort is null then
      select coalesce(max(tours.sort_order), 0) + 1 into next_sort from public.tours;
    end if;
    insert into public.tours (slug, category_id, status, featured, sort_order)
    values (next_slug, next_category, next_status, next_featured, next_sort)
    returning id into target;
  else
    update public.tours
    set
      slug = next_slug,
      category_id = next_category,
      status = next_status,
      featured = next_featured,
      sort_order = coalesce(next_sort, sort_order)
    where id = target;
  end if;

  for image in
    select value from jsonb_array_elements(coalesce(payload->'images', '[]'::jsonb))
  loop
    if (image->>'id') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
      kept_images := kept_images || (image->>'id')::uuid;
    end if;
  end loop;

  select coalesce(array_agg(storage_path), '{}')
  into removed_paths
  from public.tour_images
  where tour_id = target
    and storage_path is not null
    and not (id = any(kept_images));

  delete from public.tour_images
  where tour_id = target
    and not (id = any(kept_images));

  update public.tour_images
  set role = 'gallery'
  where tour_id = target;

  delete from public.tour_itinerary_items where tour_id = target;
  delete from public.tour_faqs where tour_id = target;
  delete from public.tour_translations where tour_id = target;
  delete from public.tour_pricing where tour_id = target;

  for translation in
    select value from jsonb_array_elements(coalesce(payload->'translations', '[]'::jsonb))
  loop
    language := translation->>'language';
    if language not in ('en', 'es') then
      continue;
    end if;
    if length(btrim(coalesce(translation->>'name', ''))) = 0
      and length(btrim(coalesce(translation->>'summary', ''))) = 0
      and length(btrim(coalesce(translation->>'description', ''))) = 0
      and length(btrim(coalesce(translation->>'location', ''))) = 0
      and length(btrim(coalesce(translation->>'duration', ''))) = 0
      and length(btrim(coalesce(translation->>'difficulty', ''))) = 0
      and length(btrim(coalesce(translation->>'minimum_age', ''))) = 0
      and length(btrim(coalesce(translation->>'minimum_group_size', ''))) = 0
      and length(btrim(coalesce(translation->>'transportation', ''))) = 0
      and length(btrim(coalesce(translation->>'meals', ''))) = 0
      and length(btrim(coalesce(translation->>'recommendations', ''))) = 0
      and length(btrim(coalesce(translation->>'important', ''))) = 0
      and jsonb_array_length(coalesce(translation->'departure_times', '[]'::jsonb)) = 0
      and jsonb_array_length(coalesce(translation->'highlights', '[]'::jsonb)) = 0
      and jsonb_array_length(coalesce(translation->'included', '[]'::jsonb)) = 0
      and jsonb_array_length(coalesce(translation->'excluded', '[]'::jsonb)) = 0
      and jsonb_array_length(coalesce(translation->'what_to_bring', '[]'::jsonb)) = 0
      and jsonb_array_length(coalesce(translation->'requirements', '[]'::jsonb)) = 0
      and jsonb_array_length(coalesce(translation->'itinerary', '[]'::jsonb)) = 0
      and jsonb_array_length(coalesce(translation->'faqs', '[]'::jsonb)) = 0
    then
      continue;
    end if;

    insert into public.tour_translations (
      tour_id, language, name, summary, description, location, duration, difficulty,
      minimum_age, minimum_group_size, transportation, meals, recommendations, important,
      departure_times, highlights, included, excluded, what_to_bring, requirements
    )
    values (
      target,
      language,
      btrim(coalesce(translation->>'name', '')),
      btrim(coalesce(translation->>'summary', '')),
      nullif(btrim(coalesce(translation->>'description', '')), ''),
      nullif(btrim(coalesce(translation->>'location', '')), ''),
      nullif(btrim(coalesce(translation->>'duration', '')), ''),
      nullif(btrim(coalesce(translation->>'difficulty', '')), ''),
      nullif(btrim(coalesce(translation->>'minimum_age', '')), ''),
      nullif(btrim(coalesce(translation->>'minimum_group_size', '')), ''),
      nullif(btrim(coalesce(translation->>'transportation', '')), ''),
      nullif(btrim(coalesce(translation->>'meals', '')), ''),
      nullif(btrim(coalesce(translation->>'recommendations', '')), ''),
      nullif(btrim(coalesce(translation->>'important', '')), ''),
      coalesce((
        select array_agg(btrim(item.value) order by item.ordinality)
        from jsonb_array_elements_text(coalesce(translation->'departure_times', '[]'::jsonb)) with ordinality as item(value, ordinality)
        where length(btrim(item.value)) > 0
      ), '{}'),
      coalesce((
        select array_agg(btrim(item.value) order by item.ordinality)
        from jsonb_array_elements_text(coalesce(translation->'highlights', '[]'::jsonb)) with ordinality as item(value, ordinality)
        where length(btrim(item.value)) > 0
      ), '{}'),
      coalesce((
        select array_agg(btrim(item.value) order by item.ordinality)
        from jsonb_array_elements_text(coalesce(translation->'included', '[]'::jsonb)) with ordinality as item(value, ordinality)
        where length(btrim(item.value)) > 0
      ), '{}'),
      coalesce((
        select array_agg(btrim(item.value) order by item.ordinality)
        from jsonb_array_elements_text(coalesce(translation->'excluded', '[]'::jsonb)) with ordinality as item(value, ordinality)
        where length(btrim(item.value)) > 0
      ), '{}'),
      coalesce((
        select array_agg(btrim(item.value) order by item.ordinality)
        from jsonb_array_elements_text(coalesce(translation->'what_to_bring', '[]'::jsonb)) with ordinality as item(value, ordinality)
        where length(btrim(item.value)) > 0
      ), '{}'),
      coalesce((
        select array_agg(btrim(item.value) order by item.ordinality)
        from jsonb_array_elements_text(coalesce(translation->'requirements', '[]'::jsonb)) with ordinality as item(value, ordinality)
        where length(btrim(item.value)) > 0
      ), '{}')
    );

    insert into public.tour_itinerary_items (tour_id, language, sort_order, title, detail)
    select
      target,
      language,
      (item.ordinality - 1)::integer,
      btrim(item.value->>'title'),
      nullif(btrim(coalesce(item.value->>'detail', '')), '')
    from jsonb_array_elements(coalesce(translation->'itinerary', '[]'::jsonb)) with ordinality as item(value, ordinality)
    where length(btrim(coalesce(item.value->>'title', ''))) > 0;

    insert into public.tour_faqs (tour_id, language, sort_order, question, answer)
    select
      target,
      language,
      (item.ordinality - 1)::integer,
      btrim(item.value->>'question'),
      btrim(item.value->>'answer')
    from jsonb_array_elements(coalesce(translation->'faqs', '[]'::jsonb)) with ordinality as item(value, ordinality)
    where length(btrim(coalesce(item.value->>'question', ''))) > 0
      and length(btrim(coalesce(item.value->>'answer', ''))) > 0;
  end loop;

  insert into public.tour_pricing (tour_id, code, amount, sort_order)
  select
    target,
    item.value->>'code',
    (item.value->>'amount')::numeric,
    (item.ordinality - 1)::integer
  from jsonb_array_elements(coalesce(payload->'pricing', '[]'::jsonb)) with ordinality as item(value, ordinality);

  insert into public.tour_pricing_translations (pricing_id, language, label)
  select pricing.id, copy.language, copy.label
  from public.tour_pricing as pricing
  join jsonb_array_elements(coalesce(payload->'pricing', '[]'::jsonb)) as item
    on item->>'code' = pricing.code
  cross join lateral (
    values ('en', btrim(item->>'label_en')), ('es', btrim(item->>'label_es'))
  ) as copy(language, label)
  where pricing.tour_id = target
    and length(copy.label) > 0;

  for image_id, image in
    select (item.value->>'id')::uuid, item.value
    from jsonb_array_elements(coalesce(payload->'images', '[]'::jsonb)) with ordinality as item(value, ordinality)
  loop
    if exists (
      select 1 from public.tour_images
      where tour_images.id = image_id and tour_images.tour_id <> target
    ) then
      raise exception 'image belongs to another tour';
    end if;

    if exists (select 1 from public.tour_images where tour_images.id = image_id) then
      update public.tour_images
      set
        role = case when image->>'role' = 'cover' then 'cover' else 'gallery' end,
        sort_order = coalesce((
          select (ordered.ordinality - 1)::integer
          from jsonb_array_elements(coalesce(payload->'images', '[]'::jsonb)) with ordinality as ordered(value, ordinality)
          where ordered.value->>'id' = image->>'id'
          limit 1
        ), 0),
        storage_path = nullif(btrim(coalesce(image->>'storage_path', '')), ''),
        local_source = nullif(btrim(coalesce(image->>'local_source', '')), ''),
        object_position = nullif(btrim(coalesce(image->>'object_position', '')), ''),
        alt_en = nullif(btrim(coalesce(image->>'alt_en', '')), ''),
        alt_es = nullif(btrim(coalesce(image->>'alt_es', '')), '')
      where id = image_id
        and tour_id = target;
    else
      insert into public.tour_images (
        id, tour_id, role, sort_order, storage_path, local_source, object_position, alt_en, alt_es
      )
      values (
        image_id,
        target,
        case when image->>'role' = 'cover' then 'cover' else 'gallery' end,
        coalesce((
          select (ordered.ordinality - 1)::integer
          from jsonb_array_elements(coalesce(payload->'images', '[]'::jsonb)) with ordinality as ordered(value, ordinality)
          where ordered.value->>'id' = image->>'id'
          limit 1
        ), 0),
        nullif(btrim(coalesce(image->>'storage_path', '')), ''),
        nullif(btrim(coalesce(image->>'local_source', '')), ''),
        nullif(btrim(coalesce(image->>'object_position', '')), ''),
        nullif(btrim(coalesce(image->>'alt_en', '')), ''),
        nullif(btrim(coalesce(image->>'alt_es', '')), '')
      );
    end if;
  end loop;

  return jsonb_build_object(
    'ok', true,
    'id', target,
    'removed_storage_paths', to_jsonb(removed_paths)
  );
exception
  when unique_violation then
    return jsonb_build_object('ok', false, 'errors', jsonb_build_array('Ese slug o esa fotografía ya está en uso.'));
end;
$function$;

create or replace function public.admin_delete_tour(target uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $function$
declare
  removed_paths text[] := '{}';
begin
  if auth.uid() is null or not public.is_admin() then
    return jsonb_build_object('ok', false, 'errors', jsonb_build_array('No tienes permiso para eliminar tours.'));
  end if;

  if not exists (select 1 from public.tours where id = target) then
    return jsonb_build_object('ok', false, 'errors', jsonb_build_array('Este tour ya no existe.'));
  end if;

  select coalesce(array_agg(storage_path), '{}')
  into removed_paths
  from public.tour_images
  where tour_id = target
    and storage_path is not null;

  delete from public.tours where id = target;

  return jsonb_build_object('ok', true, 'removed_storage_paths', to_jsonb(removed_paths));
end;
$function$;

create or replace function public.admin_set_tour_featured(target uuid, next_featured boolean)
returns jsonb
language plpgsql
security definer
set search_path = public
as $function$
begin
  if auth.uid() is null or not public.is_admin() then
    return jsonb_build_object('ok', false, 'errors', jsonb_build_array('No tienes permiso para editar tours.'));
  end if;

  update public.tours set featured = next_featured where id = target;
  if not found then
    return jsonb_build_object('ok', false, 'errors', jsonb_build_array('Este tour ya no existe.'));
  end if;
  return jsonb_build_object('ok', true);
end;
$function$;

create or replace function public.admin_set_tour_status(target uuid, next_status text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $function$
declare
  current_tour public.tours%rowtype;
  errors text[] := '{}';
  price_count integer;
  cover_count integer;
begin
  if auth.uid() is null or not public.is_admin() then
    return jsonb_build_object('ok', false, 'errors', jsonb_build_array('No tienes permiso para publicar tours.'));
  end if;

  if next_status not in ('draft', 'published') then
    return jsonb_build_object('ok', false, 'errors', jsonb_build_array('El estado de publicación no es válido.'));
  end if;

  select * into current_tour from public.tours where id = target;
  if not found then
    return jsonb_build_object('ok', false, 'errors', jsonb_build_array('Este tour ya no existe.'));
  end if;

  if next_status = 'published' then
    if current_tour.slug !~ '^[a-z0-9-]+$' then
      errors := errors || 'El slug solo puede usar letras minúsculas, números y guiones.';
    end if;
    if not exists (
      select 1 from public.tour_translations
      where tour_id = target and language = 'es' and length(btrim(name)) > 0
    ) then
      errors := errors || 'El nombre en español es obligatorio para publicar.';
    end if;
    if not exists (
      select 1 from public.tour_translations
      where tour_id = target and language = 'en' and length(btrim(name)) > 0
    ) then
      errors := errors || 'El nombre en inglés es obligatorio para publicar.';
    end if;
    if not exists (
      select 1 from public.tour_translations
      where tour_id = target and language = 'es' and length(btrim(summary)) > 0
    ) then
      errors := errors || 'La descripción corta en español es obligatoria para publicar.';
    end if;
    if not exists (
      select 1 from public.tour_translations
      where tour_id = target and language = 'en' and length(btrim(summary)) > 0
    ) then
      errors := errors || 'La descripción corta en inglés es obligatoria para publicar.';
    end if;
    if not exists (
      select 1 from public.tour_translations
      where tour_id = target and language = 'es' and length(btrim(coalesce(description, ''))) > 0
    ) then
      errors := errors || 'La descripción completa en español es obligatoria para publicar.';
    end if;
    if not exists (
      select 1 from public.tour_translations
      where tour_id = target and language = 'en' and length(btrim(coalesce(description, ''))) > 0
    ) then
      errors := errors || 'La descripción completa en inglés es obligatoria para publicar.';
    end if;
    if current_tour.category_id is null then
      errors := errors || 'Selecciona una categoría válida para publicar.';
    end if;
    select count(*) into price_count
    from public.tour_pricing
    join public.tour_pricing_translations as en
      on en.pricing_id = tour_pricing.id and en.language = 'en' and length(btrim(en.label)) > 0
    join public.tour_pricing_translations as es
      on es.pricing_id = tour_pricing.id and es.language = 'es' and length(btrim(es.label)) > 0
    where tour_pricing.tour_id = target
      and tour_pricing.amount > 0;
    if price_count < 1 then
      errors := errors || 'Agrega al menos un precio mayor que cero para publicar.';
    end if;
    select count(*) into cover_count
    from public.tour_images
    where tour_id = target and role = 'cover' and storage_path is not null;
    if cover_count <> 1 then
      errors := errors || 'Sube una fotografía de portada para publicar.';
    end if;
    if cardinality(errors) > 0 then
      return jsonb_build_object('ok', false, 'errors', to_jsonb(errors));
    end if;
  end if;

  update public.tours set status = next_status where id = target;
  return jsonb_build_object('ok', true);
end;
$function$;

create or replace function public.admin_reorder_tours(ordered_ids uuid[])
returns jsonb
language plpgsql
security definer
set search_path = public
as $function$
begin
  if auth.uid() is null or not public.is_admin() then
    return jsonb_build_object('ok', false, 'errors', jsonb_build_array('No tienes permiso para ordenar tours.'));
  end if;

  if (
    select count(*) from public.tours where id = any(ordered_ids)
  ) <> cardinality(ordered_ids) then
    return jsonb_build_object('ok', false, 'errors', jsonb_build_array('No se pudo actualizar el orden.'));
  end if;

  update public.tours as tour
  set sort_order = items.ordinality::integer
  from unnest(ordered_ids) with ordinality as items(id, ordinality)
  where tour.id = items.id;

  return jsonb_build_object('ok', true);
end;
$function$;

create or replace function public.admin_save_category(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $function$
declare
  target text;
  next_slug text;
  next_sort integer;
  next_path text;
  previous_path text;
  translation jsonb;
  language text;
  copy_name text;
  has_name boolean := false;
begin
  if auth.uid() is null or not public.is_admin() then
    return jsonb_build_object('ok', false, 'errors', jsonb_build_array('No tienes permiso para guardar categorías.'));
  end if;

  target := nullif(btrim(coalesce(payload->>'id', '')), '');
  next_slug := btrim(coalesce(payload->>'slug', ''));
  next_path := nullif(btrim(coalesce(payload->>'image_storage_path', '')), '');

  if next_slug !~ '^[a-z0-9-]+$' then
    return jsonb_build_object('ok', false, 'errors', jsonb_build_array('El slug solo puede usar letras minúsculas, números y guiones.'));
  end if;

  if target is null then
    target := next_slug;
  elsif target !~ '^[a-z0-9-]+$' then
    return jsonb_build_object('ok', false, 'errors', jsonb_build_array('El identificador de la categoría no es válido.'));
  end if;

  if exists (
    select 1 from public.categories
    where categories.slug = next_slug and categories.id <> target
  ) then
    return jsonb_build_object('ok', false, 'errors', jsonb_build_array('Ese slug ya está en uso.'));
  end if;

  for translation in
    select value from jsonb_array_elements(coalesce(payload->'translations', '[]'::jsonb))
  loop
    language := translation->>'language';
    copy_name := btrim(coalesce(translation->>'name', ''));
    if language in ('en', 'es') and length(copy_name) > 0 then
      has_name := true;
    end if;
  end loop;

  if not has_name then
    return jsonb_build_object('ok', false, 'errors', jsonb_build_array('Escribe el nombre en español o en inglés.'));
  end if;

  begin
    next_sort := nullif(payload->>'sort_order', '')::integer;
  exception when invalid_text_representation then
    next_sort := null;
  end;

  if exists (select 1 from public.categories where id = target) then
    select image_storage_path into previous_path from public.categories where id = target;
    update public.categories
    set
      slug = next_slug,
      sort_order = coalesce(next_sort, sort_order),
      image_storage_path = next_path,
      image_position = coalesce(nullif(btrim(coalesce(payload->>'image_position', '')), ''), image_position, 'center')
    where id = target;
  else
    if exists (select 1 from public.categories where id = target) then
      return jsonb_build_object('ok', false, 'errors', jsonb_build_array('Ese identificador ya está en uso.'));
    end if;
    if next_sort is null then
      select coalesce(max(sort_order), 0) + 1 into next_sort from public.categories;
    end if;
    previous_path := null;
    insert into public.categories (id, slug, sort_order, image_storage_path, image_position)
    values (target, next_slug, next_sort, next_path, coalesce(nullif(btrim(coalesce(payload->>'image_position', '')), ''), 'center'));
  end if;

  delete from public.category_translations where category_id = target;

  insert into public.category_translations (category_id, language, name, home_label, description, alt_text)
  select
    target,
    item->>'language',
    btrim(item->>'name'),
    btrim(item->>'name'),
    nullif(btrim(coalesce(item->>'description', '')), ''),
    nullif(btrim(coalesce(item->>'alt_text', '')), '')
  from jsonb_array_elements(coalesce(payload->'translations', '[]'::jsonb)) as item
  where item->>'language' in ('en', 'es')
    and length(btrim(coalesce(item->>'name', ''))) > 0;

  return jsonb_build_object(
    'ok', true,
    'id', target,
    'removed_storage_paths',
      case
        when previous_path is not null and previous_path is distinct from next_path then jsonb_build_array(previous_path)
        else '[]'::jsonb
      end
  );
exception
  when unique_violation then
    return jsonb_build_object('ok', false, 'errors', jsonb_build_array('Ese slug ya está en uso.'));
end;
$function$;

create or replace function public.admin_delete_category(target text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $function$
declare
  assigned integer;
  image_path text;
begin
  if auth.uid() is null or not public.is_admin() then
    return jsonb_build_object('ok', false, 'errors', jsonb_build_array('No tienes permiso para eliminar categorías.'));
  end if;

  if not exists (select 1 from public.categories where id = target) then
    return jsonb_build_object('ok', false, 'errors', jsonb_build_array('Esta categoría ya no existe.'));
  end if;

  select count(*) into assigned from public.tours where category_id = target;
  if assigned > 0 then
    return jsonb_build_object(
      'ok', false,
      'errors', jsonb_build_array(
        format(
          'Esta categoría tiene %s %s. Reasígnalos a otra categoría para poder eliminarla.',
          assigned,
          case when assigned = 1 then 'tour' else 'tours' end
        )
      )
    );
  end if;

  select image_storage_path into image_path from public.categories where id = target;
  delete from public.category_translations where category_id = target;
  delete from public.categories where id = target;

  return jsonb_build_object(
    'ok', true,
    'removed_storage_paths',
      case when image_path is null then '[]'::jsonb else jsonb_build_array(image_path) end
  );
end;
$function$;

create or replace function public.admin_reorder_categories(ordered_ids text[])
returns jsonb
language plpgsql
security definer
set search_path = public
as $function$
begin
  if auth.uid() is null or not public.is_admin() then
    return jsonb_build_object('ok', false, 'errors', jsonb_build_array('No tienes permiso para ordenar categorías.'));
  end if;

  if (
    select count(*) from public.categories where id = any(ordered_ids)
  ) <> cardinality(ordered_ids) then
    return jsonb_build_object('ok', false, 'errors', jsonb_build_array('No se pudo actualizar el orden.'));
  end if;

  update public.categories as category
  set sort_order = items.ordinality::integer
  from unnest(ordered_ids) with ordinality as items(id, ordinality)
  where category.id = items.id;

  return jsonb_build_object('ok', true);
end;
$function$;

revoke all on function public.admin_save_tour(jsonb) from public, anon;
revoke all on function public.admin_delete_tour(uuid) from public, anon;
revoke all on function public.admin_set_tour_featured(uuid, boolean) from public, anon;
revoke all on function public.admin_set_tour_status(uuid, text) from public, anon;
revoke all on function public.admin_reorder_tours(uuid[]) from public, anon;
revoke all on function public.admin_save_category(jsonb) from public, anon;
revoke all on function public.admin_delete_category(text) from public, anon;
revoke all on function public.admin_reorder_categories(text[]) from public, anon;

grant execute on function public.admin_save_tour(jsonb) to authenticated;
grant execute on function public.admin_delete_tour(uuid) to authenticated;
grant execute on function public.admin_set_tour_featured(uuid, boolean) to authenticated;
grant execute on function public.admin_set_tour_status(uuid, text) to authenticated;
grant execute on function public.admin_reorder_tours(uuid[]) to authenticated;
grant execute on function public.admin_save_category(jsonb) to authenticated;
grant execute on function public.admin_delete_category(text) to authenticated;
grant execute on function public.admin_reorder_categories(text[]) to authenticated;
