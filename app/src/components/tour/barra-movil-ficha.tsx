import { whatsappConRef } from '@/lib/whatsapp-ref'
import * as FancyButton from '@/components/alignui/fancy-button'
import { Link } from 'react-router-dom'
import { formatoDinero, type Tour } from '@/data/home'
import { type SubVarianteTour } from '@/data/tours'
import { precioDeTramo, precioDesde, tramoDe } from '@/lib/tarifas'
import { t, tp } from '@/lib/i18n'
import type { ListoReserva } from '@/components/tour/widget-reserva'

// Barra inferior fija de la ficha en móvil (wireframe A5) — el CTA persistente
// que la home resolvió con su propio sticky (hero.tsx). Con la ficha entera de
// scroll por delante, el widget desaparece pronto: sin esto, el visitante que
// termina de leer el itinerario no tiene dónde reservar.
//
// Mismo idioma que el CTA sticky del hero: bg-papel + border-t hairline.
// Etapa A: el CTA es el mismo FancyButton primary del widget — un solo
// lenguaje de botón de acción en toda la ficha (PLAN-ALIGNUI.md).
//
// [2026-08-21, auditoría móvil] `lg:hidden`, antes `md:hidden`. El widget de
// la ficha solo se vuelve sticky en `lg` (pages/tour.tsx: la rejilla es
// `lg:grid-cols-[...]` y la columna `lg:sticky`), así que entre 768px y
// 1023px —iPad en vertical, tablets Android, un móvil grande en apaisado— la
// página se quedaba SIN LOS DOS: la barra ya se había escondido y el widget
// todavía no se había vuelto sticky. En esa franja no había ningún CTA
// persistente en toda la ficha. El `pb` reservado por pages/tour.tsx se mueve
// al mismo breakpoint, o el hueco se cerraría con la barra todavía encima.
//
// pb-[max(...,env(safe-area-inset-bottom))] (auditoría móvil 2026-07-17):
// sin esto, en un iPhone con home indicator la barra queda con solo 12px
// reales hasta el borde — justo la franja del gesto de swipe-to-home. El
// max() no resta espacio en móviles sin notch (env() da 0 ahí).
//
// [2026-12-03, Melvin] EN LOS TOURS QUE SE VENDEN POR BARCO (charter, Saona)
// LA BARRA YA NO DICE «/person». Enseñaba `tour.precioLight`, que para el
// charter es el tramo por persona más barato de TODOS los barcos (US$ 52,25 con
// los tramos ajenos que mandaba Odoo, US$ 75 con los buenos): un número que no
// cuadraba con ninguna card de la tabla. Ahora pinta la MISMA cifra que la card
// del barco elegido en «Price list by boat»: el total del grupo si el widget ya
// tiene personas, o el «From» de ese barco si no.
export function BarraMovilFicha({
  tour,
  barco = null,
  personas = null,
  listo = null,
}: {
  tour: Tour
  /** El barco elegido en el widget (`subVariantes`), o null si el tour no tiene. */
  barco?: SubVarianteTour | null
  /** Personas del widget, o null si todavía no ha publicado su contador. */
  personas?: number | null
  /** [2026-12-05, Melvin] El «Continue» del widget cuando ya hay fecha y precio. */
  listo?: ListoReserva | null
}) {
  const irAlWidget = () => document.getElementById('ficha-widget')?.scrollIntoView({ block: 'center' })
  const tramo = barco && personas ? tramoDe(barco.tabla, personas) : null
  const precioBarco =
    barco && barco.tabla.length > 0
      ? tramo && personas
        ? precioDeTramo(tramo, personas)
        : precioDesde(barco.tabla)
      : null

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-linea bg-papel px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
      <div className="min-w-0">
        {barco && precioBarco !== null ? (
          <>
            <p className="font-display text-base font-semibold text-navy">
              {tramo ? null : <span className="text-xs font-normal text-navy-soft">{t('From')} </span>}
              {formatoDinero(precioBarco)}
              <span className="text-xs font-normal text-navy-soft"> · {barco.nombre}</span>
            </p>
            <p className="truncate text-xs text-navy-soft">
              {tramo && personas
                ? tp(personas === 1 ? 'Your {n} guest' : 'Your {n} guests', { n: personas })
                : `★ ${tour.rating}`}
              {tour.booking !== 'consulta' ? t(' · Free cancellation') : ''}
            </p>
          </>
        ) : (
          <>
            <p className="font-display text-base font-semibold text-navy">
              {tour.precioLight !== null ? formatoDinero(tour.precioLight) : t('On request')}
              {tour.precioLight !== null ? <span className="text-xs font-normal text-navy-soft"> {t('/person')}</span> : null}
            </p>
            <p className="truncate text-xs text-navy-soft">
              ★ {tour.rating}
              {tour.booking !== 'consulta' ? t(' · Free cancellation') : ''}
            </p>
          </>
        )}
      </div>

      {/* [2026-12-05, Melvin: «la barra fija sigue en "US$ 99 · Pick a date" después de
          elegir fecha y tapa el botón Continue»] Con fecha y precio, la barra ES el
          botón de reservar: mismo enlace y mismo total que el del widget. */}
      {tour.booking === 'completo' && listo ? (
        <FancyButton.Root variant="primary" className="shrink-0" asChild>
          <Link to={listo.href}>
            {t('Continue ·')} {formatoDinero(listo.total)}
          </Link>
        </FancyButton.Root>
      ) : tour.booking === 'completo' ? (
        <FancyButton.Root variant="primary" className="shrink-0" onClick={irAlWidget}>
          {t('Pick a date')}
        </FancyButton.Root>
      ) : tour.booking === 'cotizacion' ? (
        // [2026-12-03, Melvin] Era un EnlacePrototipo (href="#", no navegaba).
        // Ahora lleva al formulario de /contact, que entra en Odoo como lead.
        <FancyButton.Root variant="primary" className="shrink-0" asChild>
          <Link to="/contact">{t('Get a quote')}</Link>
        </FancyButton.Root>
      ) : (
        <FancyButton.Root variant="primary" className="shrink-0" asChild>
          <a href={whatsappConRef()} target="_blank" rel="noopener">
            {t('Enquire')}
          </a>
        </FancyButton.Root>
      )}
    </div>
  )
}
