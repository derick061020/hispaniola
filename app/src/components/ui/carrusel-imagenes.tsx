import { atributosFoto } from '@/data/fotos-seo'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { t } from '@/lib/i18n'

// Carrusel de imágenes reusable (v3-F20, PLAN-v3.md §18) — las fotos reales de
// un servicio deslizándose solas; al hover (puntero fino) se PAUSA y aparecen
// las flechas para pasarlas a mano. Los puntos van siempre visibles (nav en
// táctil, donde no hay hover). Un componente React = un componente de Figma:
// la pieza vive en ui/ porque es reusable (hoy la usa la TourCard).
//
// La curva del deslizado (duración/easing) vive en el CSS de la pista
// (.carrusel-pista, componentes.css); el intervalo del auto-avance lo lee este
// hook del token --carrusel-intervalo. Con prefers-reduced-motion el
// auto-avance NO arranca (contenido en movimiento automático = WCAG 2.2.2):
// las flechas y los puntos siguen, pero nada se mueve solo.

// Lee un token de tiempo del :root (--x: 4s | 400ms) y lo devuelve en ms.
function leerMs(nombre: string, fallback: number): number {
  if (typeof window === 'undefined') return fallback
  const bruto = getComputedStyle(document.documentElement).getPropertyValue(nombre).trim()
  const n = parseFloat(bruto)
  if (Number.isNaN(n)) return fallback
  return bruto.endsWith('ms') ? n : n * 1000
}

export function CarruselImagenes({
  imagenes,
  etiqueta,
  autoAvance = true,
  enlace,
  className = '',
}: {
  imagenes: string[]
  /** describe el conjunto para lectores de pantalla (p. ej. el nombre del tour) */
  etiqueta: string
  /** [dev-mode] false congela el carrusel en su 1ª foto (frame para Figma) */
  autoAvance?: boolean
  /** destino al que navega un clic en la FOTO (no en las flechas ni los puntos) */
  enlace?: string
  className?: string
}) {
  const [indice, setIndice] = useState(0)
  const [pausado, setPausado] = useState(false)
  const n = imagenes.length

  // [2026-12-01, auditoría de rendimiento pedida por Samuel] SOLO AVANZA SI SE
  // VE. La home tiene 4 TourCards y cada una cambiaba de foto cada 4 s aunque
  // estuviera a 3.000 px de la pantalla: cada cambio relanza la transición de
  // la pista y la del ancho del punto activo (no compuesta), y en móvil eso
  // era trabajo de pintado constante para nada. Fuera de la vista, quieto.
  const caja = useRef<HTMLDivElement>(null)
  const [enVista, setEnVista] = useState(false)
  useEffect(() => {
    const el = caja.current
    if (!el) return
    const observador = new IntersectionObserver(([e]) => setEnVista(e.isIntersecting))
    observador.observe(el)
    return () => observador.disconnect()
  }, [])

  const ir = (i: number) => setIndice(((i % n) + n) % n)

  useEffect(() => {
    if (!autoAvance || n <= 1 || pausado || !enVista) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => setIndice((i) => (i + 1) % n), leerMs('--carrusel-intervalo', 4000))
    return () => window.clearInterval(id)
  }, [autoAvance, n, pausado, enVista])

  if (n === 0) return null

  return (
    <div
      ref={caja}
      className={`group/carrusel relative overflow-hidden bg-papel-hueso ${className}`}
      onPointerEnter={() => setPausado(true)}
      onPointerLeave={() => setPausado(false)}
      role="group"
      aria-roledescription="carousel"
      aria-label={etiqueta}
    >
      {/* Pista: las N fotos una al lado de otra (cada una al 100% del ancho),
          corrida -indice*100% en X. El deslizado (transición) está en CSS. */}
      <div className="carrusel-pista" style={{ transform: `translateX(-${indice * 100}%)` }}>
        {imagenes.map((foto) => (
          <img
            key={foto}
            src={`/fotos/${foto}.webp`}
            // [2026-12-18, Gerencia «Semana 2 SEO»] Alt real del registro
            // (data/fotos-seo.ts); sigue aria-hidden: el carrusel ya se anuncia
            // con su aria-label.
            alt={atributosFoto(foto).alt}
            aria-hidden="true"
            loading="lazy"
            className="size-full shrink-0 basis-full object-cover"
          />
        ))}
      </div>

      {/* [2026-10-02, Samuel: «basicamente que las imagenes en las tarjetas de
          los tours sean clickeables»]
          
          La card ya navegaba entera por un enlace estirado, pero la foto no:
          el bloque de la foto vive en z-20 —por encima de ese enlace— porque
          si no, las flechas y los puntos del carrusel no recibirian el
          puntero. Resultado: lo unico que NO se podia pulsar era justo lo que
          mas invita a pulsar.
          
          Este enlace va DENTRO del carrusel y en z-10: tapa la foto, y las
          flechas y los puntos (z-20, abajo) le siguen ganando. No se puede
          envolver el carrusel entero en un <a> —hay botones dentro, y un
          boton dentro de un enlace es HTML invalido—, que es por lo que el
          enlace de la card se quedo fuera desde el principio.
          
          `aria-hidden` + `tabIndex={-1}`: el enlace de verdad es el CTA «View
          tour» de la card. Este es un atajo del raton, no una parada de tab
          mas ni una entrada repetida para quien usa lector de pantalla. */}
      {enlace && (
        <Link to={enlace} tabIndex={-1} aria-hidden="true" className="absolute inset-0 z-10" />
      )}

      {n > 1 && (
        <>
          <button
            type="button"
            onClick={() => ir(indice - 1)}
            aria-label={t('Previous photo')}
            className="absolute left-2 top-1/2 z-20 grid size-8 -translate-y-1/2 place-items-center rounded-chip bg-papel/85 text-navy opacity-0 shadow-sm backdrop-blur-sm transition hover:bg-papel focus-visible:opacity-100 group-hover/carrusel:opacity-100"
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => ir(indice + 1)}
            aria-label={t('Next photo')}
            className="absolute right-2 top-1/2 z-20 grid size-8 -translate-y-1/2 place-items-center rounded-chip bg-papel/85 text-navy opacity-0 shadow-sm backdrop-blur-sm transition hover:bg-papel focus-visible:opacity-100 group-hover/carrusel:opacity-100"
          >
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>

          {/* Puntos — siempre visibles: son la única nav en táctil (sin hover).
              [2026-08-21, auditoría móvil] El punto DIBUJADO mide 6px, que es
              lo que pide el diseño, pero 6px es imposible de acertar con el
              pulgar (el mínimo cómodo son 44). El `before` transparente le
              pone al botón una zona táctil de ~30×14 sin mover un píxel del
              dibujo, y el `gap-2` + `-inset-x-1` hace que esas zonas queden
              PEGADAS entre sí: cualquier toque en la tira cae en el punto más
              cercano en vez de entre dos. No se estira más en vertical a
              propósito — el `z-20` se comería los toques del título de la
              card, que empieza justo debajo de la foto. */}
          {/* [2026-12-02, Samuel: Accesibilidad ~100 en Lighthouse] EL BOTÓN
              MIDE 24×24 Y EL PUNTO SE DIBUJA DENTRO. La zona del `before` no
              contaba: Lighthouse (y WCAG 2.5.8) miden la caja del botón, que
              era de 6×6 — 20 avisos de «diana demasiado pequeña» en la home.
              Ahora el botón es la diana (24×24, el mínimo AA) y el punto, un
              <span> centrado que sigue midiendo 6px (16px el activo). Lo único
              que cambia a la vista: los puntos quedan a 24px de centro a
              centro en vez de 14. En vertical crece 9px por arriba y por
              abajo del punto, dentro de la foto (el punto sigue a 10px del
              borde: bottom-0.5 + 9px de aire = 2,5). */}
          <div className="absolute inset-x-0 bottom-0.5 z-20 flex justify-center">
            {imagenes.map((foto, i) => (
              <button
                key={foto}
                type="button"
                onClick={() => ir(i)}
                aria-label={`Go to photo ${i + 1} of ${n}`}
                aria-current={i === indice}
                className="group/punto grid size-6 place-items-center"
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 rounded-chip shadow-sm transition-all ${
                    i === indice ? 'w-4 bg-white' : 'w-1.5 bg-white/60 group-hover/punto:bg-white/80'
                  }`}
                />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
