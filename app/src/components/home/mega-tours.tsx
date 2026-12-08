import { Link } from 'react-router-dom'
import { useCatalogo } from '@/lib/api/use-catalogo'
import { fusionarLista } from '@/lib/api/fusion-catalogo'
import { TOURS, bookingCta, formatoDinero, type Tour } from '@/data/home'
import { t } from '@/lib/i18n'
import { ChipPromo } from '@/components/ui/chip-promo'

// Megamenú Tours — el escaparate: los 4 productos, camino directo al dinero
// (ver NOTAS['home-megamenu-tours'] del prototipo). Cada tour lleva a su ficha
// real (/tours/:slug). Sin salida "Ver los N tours →" al pie (2026-07-17,
// pedido de Samuel): el menú YA muestra los 4 productos completos, así que
// ese link no llevaba a ningún catálogo más grande — era un paso muerto.
//
// v3-F14.3 (decisión de Samuel, 2026-07-14): las cards se DESNUDAN. Antes eran
// la TourCard de la sección "Nuestros tours" encogida — mismo anatómico (marco,
// chip de audiencia, precio en su bloque). Tres problemas: (1) las mismas 4
// cards reaparecen media pantalla más abajo, en el grid, así que el menú no
// aportaba nada nuevo y se leía como un trozo de página pegado al header;
// (2) un menú es superficie de NAVEGACIÓN y una card es superficie de DECISIÓN
// —precio, chip, marco— y decidir dentro de un panel que se cierra al salir el
// ratón es pedirle al usuario que se comprometa contra reloj; (3) a 200px por
// card ni la foto vendía ni el texto dejaba comparar.
//
// Ahora: foto grande, nombre y una línea de meta. Sin marco, sin chip y sin
// bloque de precio — el precio se queda como TEXTO (en un operador de tours sí
// ayuda en el menú: responde "¿me lo puedo permitir?" antes del clic), con el
// mismo idioma que la card del ticker («Desde US$ 99 · 4 h»). El hover es el
// mismo que el megamenú de Eventos (zoom de foto + título en aqua): los dos
// menús hablan por fin el mismo lenguaje.
export function MegaTours() {
  // [2026-08-18] La lista sale de Odoo: un tour despublicado desaparece de aquí
  // sin tocar código, y el «desde US$» es el del catálogo, no el que quedó
  // escrito en `data/home.ts`. Si Odoo no contesta se pinta la lista estática.
  const tours = fusionarLista(TOURS, useCatalogo())
  return (
    // Ancho AUTOAJUSTADO (2026-07-17, pedido de Samuel): ya no un rem fijo
    // por breakpoint — el panel es `w-fit`, así que mide exactamente lo que
    // ocupan sus columnas (--spacing-mega-card-ancho × Nº de columnas + gaps
    // + padding), con un tope de 92vw como red de seguridad en viewports
    // angostos. Entre md y xl, 2 columnas (2×200px = 448px, igual que antes);
    // desde xl (1280px), 4 columnas (880px, el mismo ancho de siempre — pura
    // coincidencia matemática con el 55rem que tenía antes a mano, porque el
    // valor salía de esta misma cuenta).
    <div className="w-fit max-w-[92vw] p-4">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {tours.map((tour) => (
          <CardTour key={tour.slug} tour={tour} className="w-mega-card-ancho" />
        ))}
      </div>
    </div>
  )
}

/** Card de tour del megamenú. La comparte la hoja móvil (menu-movil.tsx,
 *  2026-10-23): mismas fotos y mismo texto que en escritorio. El ancho lo
 *  pone quien la usa (`className`): fijo aquí, fluido en la hoja. */
export function CardTour({ tour, className = '' }: { tour: Tour; className?: string }) {
  return (
    // data-mega-item: ver el comentario en item-menu.tsx — marcador
    // que TabsConPaneles (nav-tabs.tsx) anima con stagger al abrir.
    <Link to={`/tours/${tour.slug}`} className={`group block ${className}`} data-mega-item>
      {/* El zoom vive en el contenedor con overflow-hidden, no en el
          <img>: escalar la imagen suelta crecería su caja y empujaría al
          texto de debajo. */}
      <span className="block h-36 overflow-hidden rounded-card bg-papel-hueso">
        <img loading="lazy" decoding="async"
          src={`/fotos/${tour.foto}.webp`}
          alt=""
          aria-hidden="true"
          className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </span>
      <span className="mt-2 block font-display text-sm font-semibold leading-tight text-navy transition-colors group-hover:text-aqua-dark">
        {tour.nombre}
      </span>
      <span className="mt-0.5 block text-xs text-navy-soft">
        {tour.precioLight !== null ? (
          <>
            {t('From')}{' '}<span className="font-semibold text-navy">{formatoDinero(tour.precioLight)}</span> ·{' '}
          </>
        ) : (
          // Isla Saona no tiene precio publicado (datos.js): en vez de
          // inventarlo, el menú dice cómo se pide — "Consultar".
          <>{bookingCta[tour.booking]} · </>
        )}
        {tour.duracionCorta}
      </span>
      {/* [2026-12-08, Blanka en Gerencia] Saona solo se vende como chárter privado. */}
      {tour.slug === 'saona-island' ? (
        <span className="mt-0.5 block text-xs font-semibold text-[#e11d48]">{t('(Private Charters Only)')}</span>
      ) : null}
      {/* [2026-10-30, Blanka] El cartel de la promo, debajo del precio. */}
      <ChipPromo slug={tour.slug} className="mt-1" />
    </Link>
  )
}
