import type { CategoryId } from '@/features/tours/catalog'
import type { TourLocaleFields } from '@/features/tours/locale'

export const spanishCategories: Record<CategoryId, { name: string; homeLabel: string }> = {
  nature: { name: 'Naturaleza y vida silvestre', homeLabel: 'Naturaleza y vida silvestre' },
  water: { name: 'Aventuras acuáticas', homeLabel: 'Aventuras acuáticas' },
  adventure: { name: 'Aventura y actividades extremas', homeLabel: 'Aventura y actividades extremas' },
  cultural: { name: 'Experiencias culturales', homeLabel: 'Experiencias culturales' },
  'full-day': { name: 'Experiencia de día completo', homeLabel: 'Experiencia de día completo' },
}

export const spanishTours: Record<string, TourLocaleFields> = {
  'rio-celeste': {
    name: 'Río Celeste',
    summary: 'Recorre el río turquesa y la catarata en el bosque lluvioso.',
    bring: 'Zapatos para caminar, agua, protector solar y repelente.',
  },
  'hanging-bridges': {
    name: 'Puentes colgantes',
    summary: 'Camina por el bosque lluvioso sobre puentes suspendidos.',
    bring: 'Zapatos cómodos para caminar, agua y repelente.',
  },
  'safari-float': {
    name: 'Safari en balsa',
    summary: 'Disfruta de un descenso tranquilo por el río, con fauna y paisaje tropical.',
    bring: 'Ropa cómoda, protector solar y muda de ropa.',
  },
  'lake-arenal-kayak': {
    name: 'Kayak en el lago Arenal',
    summary: 'Rema en el lago Arenal con vistas al volcán y a la naturaleza que lo rodea.',
    bring: 'Traje de baño, protector solar y muda de ropa.',
  },
  tubing: {
    name: 'Tubing',
    summary: 'Desciende el río entre rápidos suaves.',
    bring: 'Traje de baño, zapatos para el agua y toalla.',
  },
  'rafting-class-ii-iii': {
    name: 'Rafting clase II–III',
    summary: 'Vive el rafting en rápidos divertidos.',
    bring: 'Traje de baño, zapatos de agua bien sujetos, toalla y muda de ropa.',
  },
  'rafting-class-iii-iv': {
    name: 'Rafting clase III–IV',
    summary: 'Enfrenta rápidos más fuertes en esta aventura de aguas blancas.',
    bring: 'Traje de baño, zapatos de agua bien sujetos, toalla y muda de ropa.',
  },
  'horseback-riding': {
    name: 'Cabalgata',
    summary: 'Recorre paisajes naturales a caballo.',
    bring: 'Pantalón largo y zapatos cerrados.',
  },
  'canopy-rappel': {
    name: 'Canopy y rappel',
    summary: 'Vive el bosque desde lo alto, con canopy y rappel.',
    bring: 'Ropa cómoda y zapatos cerrados.',
  },
  'atv-jungle-maleku': {
    name: 'ATV por la selva y cultura maleku',
    summary:
      'Recorre senderos naturales en ATV y conoce la cultura maleku. Incluye equipo, guía, agua, fruta y transporte desde hoteles seleccionados.',
    bring: 'Ropa que pueda ensuciarse y zapatos cerrados.',
  },
  'discovery-adventure': {
    name: 'Aventura Discovery',
    summary: 'Explora los alrededores volcánicos de La Fortuna en ATV.',
    bring: 'Ropa cómoda y zapatos cerrados.',
  },
  'coffee-chocolate-tour': {
    name: 'Tour de café y chocolate',
    summary: 'Descubre las tradiciones del café y el chocolate de Costa Rica, y cómo se elaboran ambos.',
    bring: 'Ropa cómoda y zapatos cerrados.',
  },
  'combo-full-day': {
    name: 'Combo de día completo',
    summary: 'Combina actividades en La Fortuna. Consúltanos el itinerario disponible.',
    bring: 'Ropa cómoda y lo que corresponda según el itinerario.',
  },
}

export const spanishAlts: Record<string, string> = {
  'Waterfall at Río Celeste': 'Catarata en el río Celeste',
  'Rafters in green helmets on a rapid': 'Personas con casco verde en un rápido',
  'Two people riding an ATV through mud': 'Dos personas en un ATV atravesando el lodo',
  'Maleku hosts sharing traditional instruments inside a thatched community house':
    'Anfitriones maleku compartiendo instrumentos tradicionales en una casa comunitaria de palma',
  'Arenal volcano above the forest': 'Volcán Arenal sobre el bosque',
  'Turquoise waterfall at Río Celeste': 'Catarata turquesa en el río Celeste',
  'Group on a blue raft on a calm river': 'Grupo en una balsa azul sobre un río en calma',
  'Rafting team in a rapid': 'Equipo de rafting en un rápido',
  'Two riders on an ATV splashing through mud': 'Dos personas en un ATV salpicando lodo',
  'Riders on ATVs along a forest trail': 'Personas en ATV por un sendero del bosque',
  'Arenal volcano beyond a garden': 'Volcán Arenal detrás de un jardín',
  'Red-eyed tree frog on a leaf': 'Rana de ojos rojos sobre una hoja',
  'Arenal volcano at sunset': 'Volcán Arenal al atardecer',
  'Waterfall pouring into turquoise water': 'Catarata cayendo en agua turquesa',
  'Rafters paddling through a rapid': 'Personas remando en un rápido',
  'Red-eyed tree frog holding a stem': 'Rana de ojos rojos sujetando un tallo',
  'Hanging bridge through the forest': 'Puente colgante entre el bosque',
  'ATV crossing a muddy track': 'ATV cruzando un camino lodoso',
  'Wide view of Arenal and the surrounding hills': 'Vista amplia del Arenal y las colinas cercanas',
  'Forest below a clouded volcano': 'Bosque bajo un volcán entre nubes',
  'Turquoise water of Río Celeste': 'Agua turquesa del río Celeste',
  'Bird perched above the river': 'Ave posada sobre el río',
  'Safari float on the river': 'Safari en balsa sobre el río',
  'Arenal rising over the forest': 'Arenal elevándose sobre el bosque',
  'Aerial view of the Río Celeste waterfall': 'Vista aérea de la catarata del río Celeste',
  'Visitor walking a hanging bridge': 'Visitante caminando por un puente colgante',
  'Rafting team in whitewater': 'Equipo de rafting en aguas blancas',
  'Arenal volcano above the rainforest': 'Volcán Arenal sobre el bosque lluvioso',
  'Arenal rising over the rainforest under a soft evening sky':
    'Arenal sobre el bosque lluvioso bajo un cielo suave de atardecer',
  'A tropical lodge at dusk, shown as an example of the kind of stay Morpho Adventures can help you find':
    'Un lodge tropical al anochecer, como ejemplo del tipo de estadía que Morpho Adventures puede ayudarte a encontrar',
  'A tropical lodge at dusk, shown as an example of the kind of stay we can help you find':
    'Un lodge tropical al anochecer, como ejemplo del tipo de estadía que podemos ayudarte a encontrar',
  'Río Celeste rainforest and turquoise water': 'Bosque lluvioso y agua turquesa del río Celeste',
  'Hanging bridges through the rainforest': 'Puentes colgantes en el bosque lluvioso',
  'Hanging bridge surrounded by forest': 'Puente colgante rodeado de bosque',
  'Visitor walking across a hanging bridge': 'Visitante cruzando un puente colgante',
  'Arenal rising over the forest beside the hanging bridges':
    'Arenal sobre el bosque junto a los puentes colgantes',
  'Safari float on a tropical river': 'Safari en balsa en un río tropical',
  'Rafting Class II–III on the river': 'Rafting clase II–III en el río',
  'ATV ride through the jungle': 'Recorrido en ATV por la selva',
  'Arenal rising behind a tropical garden': 'Arenal detrás de un jardín tropical',
  'Visitors crossing a hanging bridge': 'Visitantes cruzando un puente colgante',
  'Keilyn Vargas, founder of Morpho Adventures': 'Keilyn Vargas, fundadora de Morpho Adventures',
}
