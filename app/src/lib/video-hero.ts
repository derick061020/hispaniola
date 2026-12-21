// VÍDEO DE FONDO DE LOS BANNERS (home/hero.tsx e internas/hero-interna.tsx).
//
// [2026-12-21, Samuel, sobre el pedido de Marketing del 19/12: «este video es
// para sustituir el background de la parte superior, de los banner
// principales, que tienen un video en baja calidad»] Original: «Video de
// Background.mp4», 4K HEVC con audio, 33 s, 66,7 MB. Se sirve en dos cortes,
// los dos H.264 yuv420p, 30 fps, sin audio y con faststart:
//
//   escritorio  1600x900 (el mismo tamaño que el hero.mp4 de antes), 5,4 MB
//   móvil       720x1280, recorte VERTICAL centrado del 4K, 3,2 MB. El banner
//               en un teléfono es más alto que ancho: con el apaisado,
//               object-cover tiraba dos tercios de cada fotograma y aun así
//               bajaba los píxeles enteros.
//
// Nombres NUEVOS a propósito (no se pisa hero.mp4): la CDN guarda /video y
// /fotos un año, y con el nombre viejo seguiría saliendo el vídeo anterior.
// hero.mp4 se queda para lo que no es banner (flota, fichas, sostenibilidad).
//
// ⚠️ El póster también lo nombra scripts/prerender.mjs (preload del LCP): si
// cambia aquí, cambia allí.
export const VIDEO_HERO = {
  escritorio: '/video/hero-fondo-v3.mp4',
  movil: '/video/hero-fondo-v3-movil.mp4',
  poster: '/fotos/hero-fondo-v3-poster.webp',
} as const

/** El corte que toca a esta pantalla. Mismo umbral que «conexionCara» de
 *  use-video-diferido.ts (767 px). Fuera del navegador (prerender) no se usa:
 *  el `src` del vídeo solo se pone en el cliente. */
export function srcVideoHero(): string {
  if (typeof window === 'undefined') return VIDEO_HERO.escritorio
  return window.matchMedia('(max-width: 767px)').matches ? VIDEO_HERO.movil : VIDEO_HERO.escritorio
}
