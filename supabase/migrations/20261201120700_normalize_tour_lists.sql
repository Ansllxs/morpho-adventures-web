update public.tour_translations as translation
set
  what_to_bring = items.items,
  bring = null
from public.tours as tour
join (
  values
    ('atv-jungle-maleku', 'en', array['Clothes you don''t mind getting dirty', 'Closed shoes']::text[]),
    ('atv-jungle-maleku', 'es', array['Ropa que pueda ensuciarse', 'Zapatos cerrados']::text[]),
    ('canopy-rappel', 'en', array['Comfortable clothes', 'Closed shoes']::text[]),
    ('canopy-rappel', 'es', array['Ropa cómoda', 'Zapatos cerrados']::text[]),
    ('coffee-chocolate-tour', 'en', array['Comfortable clothes', 'Closed shoes']::text[]),
    ('coffee-chocolate-tour', 'es', array['Ropa cómoda', 'Zapatos cerrados']::text[]),
    ('combo-full-day', 'en', array['Comfortable clothes', 'What you use about the itinerary']::text[]),
    ('combo-full-day', 'es', array['Ropa cómoda', 'Lo que corresponda según el itinerario']::text[]),
    ('discovery-adventure', 'en', array['Comfortable clothes', 'Closed shoes']::text[]),
    ('discovery-adventure', 'es', array['Ropa cómoda', 'Zapatos cerrados']::text[]),
    ('hanging-bridges', 'en', array['Comfortable walking shoes', 'Water', 'Insect repellent']::text[]),
    ('hanging-bridges', 'es', array['Zapatos cómodos para caminar', 'Agua', 'Repelente']::text[]),
    ('horseback-riding', 'en', array['Long pants', 'Closed shoes']::text[]),
    ('horseback-riding', 'es', array['Pantalón largo', 'Zapatos cerrados']::text[]),
    ('lake-arenal-kayak', 'en', array['Swimwear', 'Sunscreen', 'A change of clothes']::text[]),
    ('lake-arenal-kayak', 'es', array['Traje de baño', 'Protector solar', 'Muda de ropa']::text[]),
    ('rafting-class-ii-iii', 'en', array['Swimwear', 'Secure water shoes', 'Towel', 'A change of clothes']::text[]),
    ('rafting-class-ii-iii', 'es', array['Traje de baño', 'Zapatos de agua bien sujetos', 'Toalla', 'Muda de ropa']::text[]),
    ('rafting-class-iii-iv', 'en', array['Swimwear', 'Secure water shoes', 'Towel', 'A change of clothes']::text[]),
    ('rafting-class-iii-iv', 'es', array['Traje de baño', 'Zapatos de agua bien sujetos', 'Toalla', 'Muda de ropa']::text[]),
    ('rio-celeste', 'en', array['Hiking shoes', 'Water', 'Sunscreen', 'Insect repellent']::text[]),
    ('rio-celeste', 'es', array['Zapatos para caminar', 'Agua', 'Protector solar', 'Repelente']::text[]),
    ('safari-float', 'en', array['Comfortable clothes', 'Sunscreen', 'A change of clothes']::text[]),
    ('safari-float', 'es', array['Ropa cómoda', 'Protector solar', 'Muda de ropa']::text[]),
    ('tubing', 'en', array['Swimwear', 'Water shoes', 'A towel']::text[]),
    ('tubing', 'es', array['Traje de baño', 'Zapatos para el agua', 'Toalla']::text[])
) as items(slug, language, items)
  on items.slug = tour.slug
where translation.tour_id = tour.id
  and translation.language = items.language;
