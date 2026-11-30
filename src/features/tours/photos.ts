import bridgesLandscape from '@/assets/tours/portada-4-arenal-y-el-bosque.jpg'
import bridgesWalk from '@/assets/tours/portada-4-puentes-colgantes.jpg'
import hangingBridges from '@/assets/tours/hanging-bridges.jpg'
import rioAerial from '@/assets/tours/portada-4-vista-aerea-de-rio-celeste.jpg'
import discoveryAdventure from '@/assets/tours/discovery-adventure.jpg'
import malekuTrail from '@/assets/tours/maleku-gallery.jpg'
import type { Photo, Tour } from '@/features/tours/catalog'

const selected = {
  ...import.meta.glob('../../assets/tours-seleccion/rio-celeste/*.webp', {
    eager: true,
    import: 'default',
  }),
  ...import.meta.glob('../../assets/tours-seleccion/puentes-colgantes/*.webp', {
    eager: true,
    import: 'default',
  }),
  ...import.meta.glob('../../assets/tours-seleccion/safari-en-balsa/*.webp', {
    eager: true,
    import: 'default',
  }),
  ...import.meta.glob('../../assets/tours-seleccion/rafting-sarapiqui/*.webp', {
    eager: true,
    import: 'default',
  }),
  ...import.meta.glob('../../assets/tours-seleccion/atv-tours/0[1-6].webp', {
    eager: true,
    import: 'default',
  }),
} as Record<string, string>

function fromFolder(folder: string, alt: string): Photo[] {
  return Object.entries(selected)
    .filter(([path]) => path.includes(`/tours-seleccion/${folder}/`))
    .sort(([left], [right]) => left.localeCompare(right, undefined, { numeric: true }))
    .map(([, src]) => ({ src, alt, position: 'center' }))
}

const galleries: Record<string, Photo[]> = {
  'rio-celeste': [
    ...fromFolder('rio-celeste', 'Río Celeste rainforest and turquoise water'),
    {
      src: rioAerial,
      alt: 'Aerial view of the Río Celeste waterfall',
      position: 'center',
    },
  ],
  'hanging-bridges': [
    ...fromFolder('puentes-colgantes', 'Hanging bridges through the rainforest'),
    {
      src: hangingBridges,
      alt: 'Hanging bridge surrounded by forest',
      position: 'center',
    },
    {
      src: bridgesWalk,
      alt: 'Visitor walking across a hanging bridge',
      position: 'center',
    },
    {
      src: bridgesLandscape,
      alt: 'Arenal rising over the forest beside the hanging bridges',
      position: 'center 32%',
    },
  ],
  'safari-float': fromFolder('safari-en-balsa', 'Safari float on a tropical river'),
  'rafting-class-ii-iii': fromFolder('rafting-sarapiqui', 'Rafting Class II–III on the river'),
  'atv-jungle-maleku': [
    ...fromFolder('atv-tours', 'ATV ride through the jungle'),
    {
      src: malekuTrail,
      alt: 'Riders on ATVs along a forest trail',
      position: 'center',
    },
  ],
  'discovery-adventure': [
    {
      src: discoveryAdventure,
      alt: 'Arenal volcano beyond a garden',
      position: 'center 40%',
    },
  ],
}

function uniquePhotos(photos: Photo[]) {
  const seen = new Set<string>()
  return photos.filter((photo) => {
    if (seen.has(photo.src)) return false
    seen.add(photo.src)
    return true
  })
}

export function photosFor(tour: Tour): Photo[] {
  const curated = galleries[tour.slug] ?? []
  const uploaded = tour.gallery ?? []
  const photos = uniquePhotos([...curated, ...uploaded])
  if (curated.length > 0 || !tour.photo) return photos
  return uniquePhotos([tour.photo, ...photos])
}
