-- Tours are visible as soon as they are saved.
-- The status column remains, but the administration interface no longer uses drafts.
-- Existing names, prices, categories and photographs are not rewritten.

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
  next_status := 'published';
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

  if coalesce(names->>'es', '') = '' then
    errors := errors || 'Escribe el nombre en español.';
  end if;
  if coalesce(names->>'en', '') = '' then
    errors := errors || 'Escribe el nombre en inglés.';
  end if;
  if next_category is null then
    errors := errors || 'Selecciona una categoría.';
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



create or replace function public.tours_remain_public()
returns trigger
language plpgsql
as $$
begin
  if new.category_id is not null then
    new.status := 'published';
  end if;
  return new;
end;
$$;

drop trigger if exists tours_remain_public on public.tours;
create trigger tours_remain_public
before insert or update of status, category_id on public.tours
for each row
execute function public.tours_remain_public();

update public.tours
set status = 'published'
where category_id is not null
  and status is distinct from 'published';
