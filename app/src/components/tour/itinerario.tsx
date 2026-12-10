import { TituloSeccion } from '@/components/tour/titulo-seccion'
import { BLOQUE_FICHA } from '@/components/tour/bloque-ficha'
import type { FichaTour } from '@/data/tours'
import { t } from '@/lib/i18n'
import { BotonMapaMuseo, llevaMapaMuseo } from '@/components/ui/mapa-museo'

// Itinerario (wireframe A3): los 5 párrafos de prosa de la web actual se
// convierten en un timeline con horas. El turista escanea «a qué hora me
// recogen» sin leer un bloque de texto.
//
// 2026-07-17 (Samuel): se quita la columna de foto de la derecha — "no aporta
// nada, solo hace que el itinerario tenga más saltos de línea y sea más largo
// el scroll". El timeline va a ancho completo (antes 2 columnas foto+texto).
export function Itinerario({ ficha, variante }: { ficha: FichaTour; variante?: string | null }) {
  // [2026-10-14] Si el barco elegido trae su propio recorrido (Saona: Catuano,
  // Mano Juan, catamarán), se pinta ese; si no, el de la ficha.
  const sub = ficha.subVariantes?.find((s) => s.id === variante)
  const pasos = sub?.itinerario ?? ficha.itinerario
  // [2026-12-10] Un solo «See the map» por itinerario: en el centro de interpretación si lo
  // hay (Coral Quest) y, si no, en la parada de snorkel del parque (Caribbean Escape).
  const idxMapa = (() => {
    const i = pasos.findIndex((p) => llevaMapaMuseo(p.titulo))
    return i >= 0 ? i : pasos.findIndex((p) => /^Snorkeling at the Marine Park/i.test(p.titulo))
  })()
  return (
    <section id="ancla-itinerario" className={`${BLOQUE_FICHA} scroll-mt-sticky-top`}>
      {/* [v3 2026-08-06, WEBSITE-TOURS pág. 8] «Itinerary — 4 Hours» + la
          nota de recogida. La nota nace con el itinerario de DOBLE SALIDA: en
          cuanto una parada muestra dos horas hay que decir de qué son. */}
      <TituloSeccion>
        {ficha.itinerarioTitulo ?? t('Itinerary')} · {sub?.itinerario ? sub.nombre : ficha.duracion}
      </TituloSeccion>
      {ficha.itinerarioNota ? (
        // [v3 2026-08-07] Sin tope de ancho (ver comparador-premium.tsx).
        <p className="mt-2 text-sm text-navy-sub">{ficha.itinerarioNota}</p>
      ) : null}

      {/* El raíl es un border-left en la <ul>; cada hito pone su punto encima.
          Con `hora` vacía (charter y Saona coordinan a demanda) la fila no se
          rompe: la columna de hora queda vacía y el raíl sigue recto. */}
      <ul className="mt-5 flex flex-col gap-6 border-l border-linea pl-5">
        {pasos.map((paso, i) => (
          <li key={i} className="relative">
            {/* El punto se coloca DONDE EMPIEZA el padding del raíl (-left-5 es
                el espejo exacto del pl-5 de la <ul>) y se centra sobre sí mismo
                con -translate-x-1/2 → cae sobre la línea. El ring-4 en color
                papel es lo que «perfora» la línea detrás del punto. */}
            <span
              aria-hidden="true"
              className="absolute -left-5 top-1.5 size-2.5 -translate-x-1/2 rounded-chip bg-aqua ring-4 ring-papel"
            />
            {paso.hora ? (
              <span className="font-display text-xs font-semibold uppercase tracking-wide text-aqua-dark">
                {paso.hora}
              </span>
            ) : null}
            <h3 className="font-display text-base font-semibold text-navy">
              {paso.titulo}
              {/* [2026-12-08, Sr. Fernando] «See the Map» junto al centro de interpretación. */}
              {i === idxMapa ? <BotonMapaMuseo className="ml-2 align-middle" /> : null}
            </h3>
            {/* [v3] La condición va DELANTE del texto y como chip: «Only on
                4-hour charters» es lo que decide si esta parada te aplica, así
                que no puede leerse después de la descripción de una parada que
                a lo mejor no vas a hacer. */}
            {paso.nota ? (
              <span className="mt-1 inline-flex rounded-chip bg-aqua-tint px-2 py-0.5 text-xs font-semibold text-aqua-dark">
                {paso.nota}
              </span>
            ) : null}
            {paso.texto ? <p className="mt-1 text-sm text-navy-sub">{paso.texto}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  )
}
