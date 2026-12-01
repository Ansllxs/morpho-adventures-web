-- Idempotent import of the five categories, 13 official tours, verified copy,
-- prices, and local photograph relationships.
-- Every tour stays draft. Incomplete records are not published.
-- Email, hours and Facebook stay empty because they are not confirmed.

insert into public.categories (id, slug, sort_order, image_local_source, image_position)
values
  ('nature', 'nature-wildlife', 0, 'src/assets/tours/rio-celeste.png', '72% center'),
  ('water', 'water-adventures', 1, 'src/assets/tours/rafting-class-iiiii.jpg', 'center 42%'),
  ('adventure', 'adventure-extreme-activities', 2, 'src/assets/tours/atv-jungle-maleku.jpg', 'center 55%'),
  ('cultural', 'cultural-experiences', 3, 'src/assets/tours-seleccion/side-by-side/08.webp', 'center 42%'),
  ('full-day', 'full-day-experience', 4, 'src/assets/tours/portada-4-arenal-y-el-bosque.jpg', 'center 35%')
on conflict (id) do update
set
  slug = excluded.slug,
  sort_order = excluded.sort_order,
  image_local_source = excluded.image_local_source,
  image_position = excluded.image_position;

insert into public.category_translations (category_id, language, name, home_label, alt_text)
values
  ('nature', 'en', 'Nature & Wildlife', 'Nature & Wildlife', 'Waterfall at Río Celeste'),
  ('nature', 'es', 'Naturaleza y vida silvestre', 'Naturaleza y vida silvestre', 'Catarata en el río Celeste'),
  ('water', 'en', 'Water Adventures', 'Water Adventures', 'Rafters in green helmets on a rapid'),
  ('water', 'es', 'Aventuras acuáticas', 'Aventuras acuáticas', 'Personas con casco verde en un rápido'),
  ('adventure', 'en', 'Adventure & Extreme Activities', 'Adventure & Extreme Activities', 'Two people riding an ATV through mud'),
  ('adventure', 'es', 'Aventura y actividades extremas', 'Aventura y actividades extremas', 'Dos personas en un ATV atravesando el lodo'),
  ('cultural', 'en', 'Cultural Experiences', 'Cultural Experiences', 'Maleku hosts sharing traditional instruments inside a thatched community house'),
  ('cultural', 'es', 'Experiencias culturales', 'Experiencias culturales', 'Anfitriones maleku compartiendo instrumentos tradicionales en una casa comunitaria de palma'),
  ('full-day', 'en', 'Full-Day Experience', 'Full-Day Experience', 'Arenal volcano above the forest'),
  ('full-day', 'es', 'Experiencia de día completo', 'Experiencia de día completo', 'Volcán Arenal sobre el bosque')
on conflict (category_id, language) do update
set
  name = excluded.name,
  home_label = excluded.home_label,
  alt_text = excluded.alt_text;

insert into public.tours (slug, category_id, currency, status, featured, sort_order)
values
  ('rio-celeste', 'nature', 'USD', 'draft', false, 0),
  ('hanging-bridges', 'nature', 'USD', 'draft', false, 1),
  ('safari-float', 'water', 'USD', 'draft', false, 2),
  ('lake-arenal-kayak', 'water', 'USD', 'draft', false, 3),
  ('tubing', 'water', 'USD', 'draft', false, 4),
  ('rafting-class-ii-iii', 'water', 'USD', 'draft', false, 5),
  ('rafting-class-iii-iv', 'water', 'USD', 'draft', false, 6),
  ('horseback-riding', 'adventure', 'USD', 'draft', false, 7),
  ('canopy-rappel', 'adventure', 'USD', 'draft', false, 8),
  ('atv-jungle-maleku', 'adventure', 'USD', 'draft', false, 9),
  ('discovery-adventure', 'adventure', 'USD', 'draft', false, 10),
  ('coffee-chocolate-tour', 'cultural', 'USD', 'draft', false, 11),
  ('combo-full-day', 'full-day', 'USD', 'draft', false, 12)
on conflict (slug) do update
set
  category_id = excluded.category_id,
  currency = excluded.currency,
  sort_order = excluded.sort_order;

insert into public.tour_translations (tour_id, language, name, summary, bring)
select tours.id, copy.language, copy.name, copy.summary, copy.bring
from public.tours
join (
  values
    ('rio-celeste', 'en', 'Río Celeste', 'Explore turquoise river and waterfall in the rainforest.', 'Hiking shoes, water, sunscreen and insect repellent.'),
    ('rio-celeste', 'es', 'Río Celeste', 'Recorre el río turquesa y la catarata en el bosque lluvioso.', 'Zapatos para caminar, agua, protector solar y repelente.'),
    ('hanging-bridges', 'en', 'Hanging Bridges', 'Walk through the rainforest on suspended bridges.', 'Comfortable walking shoes, water and insect repellent.'),
    ('hanging-bridges', 'es', 'Puentes colgantes', 'Camina por el bosque lluvioso sobre puentes suspendidos.', 'Zapatos cómodos para caminar, agua y repelente.'),
    ('safari-float', 'en', 'Safari Float', 'Enjoy a relaxing river float with wildlife and tropical scenery.', 'Comfortable clothes, sunscreen and a change of clothes.'),
    ('safari-float', 'es', 'Safari en balsa', 'Disfruta de un descenso tranquilo por el río, con fauna y paisaje tropical.', 'Ropa cómoda, protector solar y muda de ropa.'),
    ('lake-arenal-kayak', 'en', 'Lake Arenal Kayak', 'Paddle Lake Arenal with views of the volcano and surrounding nature.', 'Swimwear, sunscreen and a change of clothes.'),
    ('lake-arenal-kayak', 'es', 'Kayak en el lago Arenal', 'Rema en el lago Arenal con vistas al volcán y a la naturaleza que lo rodea.', 'Traje de baño, protector solar y muda de ropa.'),
    ('tubing', 'en', 'Tubing', 'Float down the river through small rapids.', 'Swimwear, water shoes and a towel.'),
    ('tubing', 'es', 'Tubing', 'Desciende el río entre rápidos suaves.', 'Traje de baño, zapatos para el agua y toalla.'),
    ('rafting-class-ii-iii', 'en', 'Rafting Class II–III', 'Experience whitewater rafting with fun rapids.', 'Swimwear, secure water shoes, towel and a change of clothes.'),
    ('rafting-class-ii-iii', 'es', 'Rafting clase II–III', 'Vive el rafting en rápidos divertidos.', 'Traje de baño, zapatos de agua bien sujetos, toalla y muda de ropa.'),
    ('rafting-class-iii-iv', 'en', 'Rafting Class III–IV', 'Take on stronger rapids on this whitewater adventure.', 'Swimwear, secure water shoes, towel and a change of clothes.'),
    ('rafting-class-iii-iv', 'es', 'Rafting clase III–IV', 'Enfrenta rápidos más fuertes en esta aventura de aguas blancas.', 'Traje de baño, zapatos de agua bien sujetos, toalla y muda de ropa.'),
    ('horseback-riding', 'en', 'Horseback Riding', 'Explore natural landscapes on horseback.', 'Long pants and closed shoes.'),
    ('horseback-riding', 'es', 'Cabalgata', 'Recorre paisajes naturales a caballo.', 'Pantalón largo y zapatos cerrados.'),
    ('canopy-rappel', 'en', 'Canopy + Rappel', 'Experience the rainforest from above with ziplining and rappelling.', 'Comfortable clothes and closed shoes.'),
    ('canopy-rappel', 'es', 'Canopy y rappel', 'Vive el bosque desde lo alto, con canopy y rappel.', 'Ropa cómoda y zapatos cerrados.'),
    ('atv-jungle-maleku', 'en', 'ATV Jungle & Maleku', 'Ride an ATV on nature trails and discover Maleku culture. Includes equipment, guide, water, fruit and transport from selected hotels.', 'Clothes you don''t mind getting dirty and closed shoes.'),
    ('atv-jungle-maleku', 'es', 'ATV por la selva y cultura maleku', 'Recorre senderos naturales en ATV y conoce la cultura maleku. Incluye equipo, guía, agua, fruta y transporte desde hoteles seleccionados.', 'Ropa que pueda ensuciarse y zapatos cerrados.'),
    ('discovery-adventure', 'en', 'Discovery Adventure', 'Explore the volcanic surroundings of La Fortuna on an ATV.', 'Comfortable clothes and closed shoes.'),
    ('discovery-adventure', 'es', 'Aventura Discovery', 'Explora los alrededores volcánicos de La Fortuna en ATV.', 'Ropa cómoda y zapatos cerrados.'),
    ('coffee-chocolate-tour', 'en', 'Coffee & Chocolate Tour', 'Discover Costa Rican coffee and chocolate traditions, and how both are made.', 'Comfortable clothes and closed shoes.'),
    ('coffee-chocolate-tour', 'es', 'Tour de café y chocolate', 'Descubre las tradiciones del café y el chocolate de Costa Rica, y cómo se elaboran ambos.', 'Ropa cómoda y zapatos cerrados.'),
    ('combo-full-day', 'en', 'Combo Full Day', 'Combine activities in La Fortuna. Ask us for the available itinerary.', 'Comfortable clothes and what you use about the itinerary.'),
    ('combo-full-day', 'es', 'Combo de día completo', 'Combina actividades en La Fortuna. Consúltanos el itinerario disponible.', 'Ropa cómoda y lo que corresponda según el itinerario.')
) as copy(slug, language, name, summary, bring)
  on copy.slug = tours.slug
on conflict (tour_id, language) do update
set
  name = excluded.name,
  summary = excluded.summary,
  bring = excluded.bring;

insert into public.tour_pricing (tour_id, code, amount, sort_order)
select tours.id, prices.code, prices.amount, prices.sort_order
from public.tours
join (
  values
    ('rio-celeste', 'standard', 142.12, 0),
    ('hanging-bridges', 'standard', 86.00, 0),
    ('safari-float', 'standard', 83.06, 0),
    ('lake-arenal-kayak', 'standard', 81.36, 0),
    ('tubing', 'standard', 65.00, 0),
    ('rafting-class-ii-iii', 'standard', 105.87, 0),
    ('rafting-class-iii-iv', 'standard', 111.87, 0),
    ('horseback-riding', 'standard', 80.00, 0),
    ('canopy-rappel', 'standard', 65.00, 0),
    ('atv-jungle-maleku', 'single', 98.31, 0),
    ('atv-jungle-maleku', 'double', 114.13, 1),
    ('discovery-adventure', 'single', 114.13, 0),
    ('discovery-adventure', 'double', 144.64, 1),
    ('coffee-chocolate-tour', 'standard', 50.00, 0),
    ('combo-full-day', 'standard', 198.88, 0)
) as prices(slug, code, amount, sort_order)
  on prices.slug = tours.slug
on conflict (tour_id, code) do update
set
  amount = excluded.amount,
  sort_order = excluded.sort_order;

insert into public.tour_pricing_translations (pricing_id, language, label)
select tour_pricing.id, labels.language, labels.label
from public.tour_pricing
join public.tours on tours.id = tour_pricing.tour_id
join (
  values
    ('standard', 'en', 'Per person'),
    ('standard', 'es', 'Por persona'),
    ('single', 'en', 'Single'),
    ('single', 'es', 'Individual'),
    ('double', 'en', 'Double'),
    ('double', 'es', 'Doble')
) as labels(code, language, label)
  on labels.code = tour_pricing.code
on conflict (pricing_id, language) do update
set label = excluded.label;

insert into public.tour_images (
  tour_id, role, sort_order, local_source, object_position, alt_en, alt_es
)
select
  tours.id,
  case when image_index = 1 then 'cover' else 'gallery' end,
  image_index - 1,
  folders.folder || '/' || lpad(image_index::text, 2, '0') || '.webp',
  'center',
  folders.alt_en,
  folders.alt_es
from public.tours
join (
  values
    ('rio-celeste', 'src/assets/tours-seleccion/rio-celeste', 8, 'Río Celeste rainforest and turquoise water', 'Bosque lluvioso y agua turquesa del río Celeste'),
    ('hanging-bridges', 'src/assets/tours-seleccion/puentes-colgantes', 8, 'Hanging bridges through the rainforest', 'Puentes colgantes en el bosque lluvioso'),
    ('safari-float', 'src/assets/tours-seleccion/safari-en-balsa', 7, 'Safari float on a tropical river', 'Safari en balsa en un río tropical'),
    ('rafting-class-ii-iii', 'src/assets/tours-seleccion/rafting-sarapiqui', 6, 'Rafting Class II–III on the river', 'Rafting clase II–III en el río'),
    ('atv-jungle-maleku', 'src/assets/tours-seleccion/atv-tours', 6, 'ATV ride through the jungle', 'Recorrido en ATV por la selva')
) as folders(slug, folder, image_count, alt_en, alt_es)
  on folders.slug = tours.slug
cross join lateral generate_series(1, folders.image_count) as image_index
on conflict (local_source) where local_source is not null do update
set
  role = excluded.role,
  sort_order = excluded.sort_order,
  object_position = excluded.object_position,
  alt_en = excluded.alt_en,
  alt_es = excluded.alt_es;

insert into public.tour_images (
  tour_id, role, sort_order, local_source, object_position, alt_en, alt_es
)
select tours.id, extras.role, extras.sort_order, extras.local_source, extras.object_position, extras.alt_en, extras.alt_es
from public.tours
join (
  values
    ('rio-celeste', 'gallery', 8, 'src/assets/tours/portada-4-vista-aerea-de-rio-celeste.jpg', 'center', 'Aerial view of the Río Celeste waterfall', 'Vista aérea de la catarata del río Celeste'),
    ('hanging-bridges', 'gallery', 8, 'src/assets/tours/hanging-bridges.jpg', 'center', 'Hanging bridge surrounded by forest', 'Puente colgante rodeado de bosque'),
    ('hanging-bridges', 'gallery', 9, 'src/assets/tours/portada-4-puentes-colgantes.jpg', 'center', 'Visitor walking across a hanging bridge', 'Visitante cruzando un puente colgante'),
    ('hanging-bridges', 'gallery', 10, 'src/assets/tours/portada-4-arenal-y-el-bosque.jpg', 'center 32%', 'Arenal rising over the forest beside the hanging bridges', 'Arenal sobre el bosque junto a los puentes colgantes'),
    ('atv-jungle-maleku', 'gallery', 6, 'src/assets/tours/maleku-gallery.jpg', 'center', 'Riders on ATVs along a forest trail', 'Personas en ATV por un sendero del bosque'),
    ('discovery-adventure', 'cover', 0, 'src/assets/tours/discovery-adventure.jpg', 'center 40%', 'Arenal volcano beyond a garden', 'Volcán Arenal detrás de un jardín')
) as extras(slug, role, sort_order, local_source, object_position, alt_en, alt_es)
  on extras.slug = tours.slug
on conflict (local_source) where local_source is not null do update
set
  role = excluded.role,
  sort_order = excluded.sort_order,
  object_position = excluded.object_position,
  alt_en = excluded.alt_en,
  alt_es = excluded.alt_es;

insert into public.site_settings (
  id,
  whatsapp_number,
  whatsapp_display,
  instagram_handle,
  instagram_url,
  location
)
values (
  1,
  '50686130148',
  '+506 8613 0148',
  '@morphoadventures_',
  'https://www.instagram.com/morphoadventures_/',
  'La Fortuna, Costa Rica'
)
on conflict (id) do update
set
  whatsapp_number = excluded.whatsapp_number,
  whatsapp_display = excluded.whatsapp_display,
  instagram_handle = excluded.instagram_handle,
  instagram_url = excluded.instagram_url,
  location = excluded.location;
