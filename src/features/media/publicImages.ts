// WebP derivatives for the public site. Original photographs remain in src/assets.
import arenal960 from '@/assets/optimized/public/arenal-960.webp'
import arenal1600 from '@/assets/optimized/public/arenal-1600.webp'
import frogLeaf960 from '@/assets/optimized/public/frog-leaf-960.webp'
import frogLeaf1600 from '@/assets/optimized/public/frog-leaf-1600.webp'
import rioCeleste960 from '@/assets/optimized/public/rio-celeste-960.webp'
import rioCeleste1600 from '@/assets/optimized/public/rio-celeste-1600.webp'
import raftingHero960 from '@/assets/optimized/public/rafting-hero-960.webp'
import raftingHero1600 from '@/assets/optimized/public/rafting-hero-1600.webp'
import forestVolcano960 from '@/assets/optimized/public/forest-volcano-960.webp'
import forestVolcano1600 from '@/assets/optimized/public/forest-volcano-1600.webp'
import jacamar960 from '@/assets/optimized/public/jacamar-960.webp'
import jacamar1600 from '@/assets/optimized/public/jacamar-1600.webp'
import bridgesWalk960 from '@/assets/optimized/public/bridges-walk-960.webp'
import bridgesWalk1600 from '@/assets/optimized/public/bridges-walk-1600.webp'
import rioWater960 from '@/assets/optimized/public/rio-water-960.webp'
import rioWater1600 from '@/assets/optimized/public/rio-water-1600.webp'
import frogStem960 from '@/assets/optimized/public/frog-stem-960.webp'
import frogStem1600 from '@/assets/optimized/public/frog-stem-1600.webp'
import atv960 from '@/assets/optimized/public/atv-960.webp'
import atv1600 from '@/assets/optimized/public/atv-1600.webp'
import rioAerial960 from '@/assets/optimized/public/rio-aerial-960.webp'
import rioAerial1600 from '@/assets/optimized/public/rio-aerial-1600.webp'
import safari960 from '@/assets/optimized/public/safari-960.webp'
import safari1600 from '@/assets/optimized/public/safari-1600.webp'
import bridgeHero960 from '@/assets/optimized/public/bridge-hero-960.webp'
import bridgeHero1600 from '@/assets/optimized/public/bridge-hero-1600.webp'
import raftingClass960 from '@/assets/optimized/public/rafting-class-960.webp'
import raftingClass1600 from '@/assets/optimized/public/rafting-class-1600.webp'
import discovery960 from '@/assets/optimized/public/discovery-960.webp'
import discovery1600 from '@/assets/optimized/public/discovery-1600.webp'
import maleku960 from '@/assets/optimized/public/maleku-960.webp'
import maleku1600 from '@/assets/optimized/public/maleku-1600.webp'
import hanging960 from '@/assets/optimized/public/hanging-960.webp'
import hanging1600 from '@/assets/optimized/public/hanging-1600.webp'
import arenalPanorama960 from '@/assets/optimized/public/arenal-panorama-960.webp'
import arenalPanorama1600 from '@/assets/optimized/public/arenal-panorama-1600.webp'
import lodge960 from '@/assets/optimized/public/lodge-960.webp'
import lodge1600 from '@/assets/optimized/public/lodge-1600.webp'
import forestClose960 from '@/assets/optimized/public/forest-close-960.webp'
import forestClose1600 from '@/assets/optimized/public/forest-close-1600.webp'
import booking960 from '@/assets/optimized/public/booking-960.webp'
import booking1600 from '@/assets/optimized/public/booking-1600.webp'
import owner960 from '@/assets/optimized/public/owner-960.webp'
import owner1024 from '@/assets/optimized/public/owner-1024.webp'
import logoFile from '@/assets/optimized/public/logo-480.webp'

export type PublicImage = {
  src: string
  srcSet: string
  width: number
  height: number
}

function image(small: string, smallWidth: number, large: string, width: number, height: number): PublicImage {
  return {
    src: large,
    srcSet: smallWidth === width ? `${large} ${width}w` : `${small} ${smallWidth}w, ${large} ${width}w`,
    width,
    height,
  }
}

export const arenal = image(arenal960, 960, arenal1600, 1600, 1135)
export const frogLeaf = image(frogLeaf960, 960, frogLeaf1600, 1080, 720)
export const rioCeleste = image(rioCeleste960, 960, rioCeleste1600, 1600, 1000)
export const raftingHero = image(raftingHero960, 960, raftingHero1600, 1600, 1067)
export const forestVolcano = image(forestVolcano960, 960, forestVolcano1600, 1600, 900)
export const jacamar = image(jacamar960, 960, jacamar1600, 1600, 1200)
export const bridgesWalk = image(bridgesWalk960, 960, bridgesWalk1600, 1600, 1067)
export const rioWater = image(rioWater960, 960, rioWater1600, 1600, 1000)
export const frogStem = image(frogStem960, 960, frogStem1600, 1080, 720)
export const atv = image(atv960, 960, atv1600, 1600, 1068)
export const rioAerial = image(rioAerial960, 960, rioAerial1600, 1600, 1067)
export const safari = image(safari960, 960, safari1600, 1600, 1067)
export const bridgeHero = image(bridgeHero960, 960, bridgeHero1600, 1600, 1000)
export const raftingClass = image(raftingClass960, 960, raftingClass1600, 1600, 1066)
export const discovery = image(discovery960, 720, discovery1600, 768, 1024)
export const maleku = image(maleku960, 960, maleku1600, 1600, 1068)
export const hanging = image(hanging960, 960, hanging1600, 1600, 1067)
export const arenalPanorama = image(arenalPanorama960, 960, arenalPanorama1600, 1600, 1240)
export const lodge = image(lodge960, 960, lodge1600, 1400, 933)
export const forestClose = image(forestClose960, 960, forestClose1600, 1600, 1067)
export const booking = image(booking960, 960, booking1600, 1600, 1135)
export const owner = image(owner960, 960, owner1024, 1024, 576)

export const logo: PublicImage = { src: logoFile, srcSet: `${logoFile} 448w`, width: 448, height: 480 }
