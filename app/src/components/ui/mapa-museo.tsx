import { Map as MapaIcono, Maximize2 } from 'lucide-react'
import * as Modal from '@/components/alignui/modal'
import { t } from '@/lib/i18n'

// [2026-12-08, Sr. Fernando, Gerencia] El mapa nuevo del Museo Subacuático:
// un botón «See the Map» en Caribbean Escape, Coral Quest y la tarjeta del
// museo del Marine Park, y el mapa entero dentro de /underwater-museum. Tiene
// que leerse en móvil: en el visor el mapa ocupa todo el ancho y, si la
// pantalla es estrecha, se puede desplazar en horizontal para leer los rótulos.
export const MAPA_MUSEO = {
  src: '/fotos/underwater-museum-map-bavaro-reefs.webp',
  srcPequeno: '/fotos/underwater-museum-map-bavaro-reefs-960.webp',
  ancho: 1448,
  alto: 1086,
  alt: 'Map of the Bávaro Reefs Underwater Museum: passenger drop-off points, seahorses, coral tables, Horseshoe Reef, domes, structural complexity structures, underwater museum figures and the suggested visitor route (125 m × 100 m, 3–6 m deep)',
}

/** Paradas y tarjetas que llevan el botón del mapa. */
export function llevaMapaMuseo(titulo: string) {
  return /Marine Interpretation Center|Exclusive Marine Park Access|^Underwater Museum$/i.test(titulo)
}

function Visor({ children }: { children: React.ReactNode }) {
  return (
    <Modal.Root>
      <Modal.Trigger asChild>{children}</Modal.Trigger>
      <Modal.Content
        overlayClassName="bg-navy/70 p-2 sm:p-6 backdrop-blur-md"
        className="w-full max-w-6xl rounded-card-grande"
        aria-describedby={undefined}
      >
        <div className="p-3 pr-12 sm:p-5 sm:pr-14">
          <Modal.Title className="font-display text-base font-semibold text-navy sm:text-h3">
            {t('Underwater Museum map')}
          </Modal.Title>
          <div className="mt-3 max-h-[78vh] overflow-auto rounded-card">
            <img
              src={MAPA_MUSEO.src}
              alt={MAPA_MUSEO.alt}
              width={MAPA_MUSEO.ancho}
              height={MAPA_MUSEO.alto}
              className="h-auto w-full min-w-[720px] sm:min-w-0"
            />
          </div>
          <p className="mt-2 text-xs text-navy-soft sm:hidden">{t('Swipe sideways to see the whole map.')}</p>
        </div>
      </Modal.Content>
    </Modal.Root>
  )
}

/** Botón pequeño «See the map» que abre el mapa ampliado. */
export function BotonMapaMuseo({ className = '' }: { className?: string }) {
  return (
    <Visor>
      <button
        type="button"
        className={`inline-flex items-center gap-1.5 rounded-chip bg-aqua-tint px-2.5 py-1 text-xs font-semibold text-aqua-dark transition-colors hover:bg-aqua hover:text-white ${className}`}
      >
        <MapaIcono className="size-3.5" aria-hidden="true" />
        {t('See the map')}
      </button>
    </Visor>
  )
}

/** El mapa entero, integrado en la página (se amplía al pulsarlo). */
export function MapaMuseo({ titulo, texto }: { titulo?: string; texto?: string }) {
  return (
    <figure className="mx-auto w-full max-w-5xl">
      {titulo ? <h2 className="text-center font-display text-h2 font-semibold text-white">{titulo}</h2> : null}
      {texto ? <p className="mx-auto mt-2 max-w-2xl text-center text-white/85">{texto}</p> : null}
      <Visor>
        <button type="button" className="group relative mt-6 block w-full overflow-hidden rounded-card-grande shadow-xl" aria-label={t('Open the map in full size')}>
          <img
            src={MAPA_MUSEO.srcPequeno}
            srcSet={`${MAPA_MUSEO.srcPequeno} 960w, ${MAPA_MUSEO.src} ${MAPA_MUSEO.ancho}w`}
            sizes="(min-width: 1024px) 1024px, 100vw"
            alt={MAPA_MUSEO.alt}
            width={MAPA_MUSEO.ancho}
            height={MAPA_MUSEO.alto}
            loading="lazy"
            className="h-auto w-full transition-transform duration-300 group-hover:scale-[1.01]"
          />
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-chip bg-navy/75 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
            <Maximize2 className="size-3.5" aria-hidden="true" />
            {t('Tap to enlarge')}
          </span>
        </button>
      </Visor>
    </figure>
  )
}
