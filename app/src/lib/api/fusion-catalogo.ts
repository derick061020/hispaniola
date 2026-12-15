/** [2026-08-18] LOS NÚMEROS DE LA FICHA SALEN DE ODOO.
 *
 *  El precio que se COBRA ya venía del servidor (`/quote`), pero la ficha
 *  seguía enseñando su tabla de tarifas, sus horarios, sus aforos y sus
 *  add-ons desde `data/tours.ts`. Coincidían —el catálogo de Odoo se sembró
 *  del mismo tarifario—, pero eran dos verdades: el día que alguien suba un
 *  precio en Odoo, la ficha seguiría anunciando el viejo y el cliente pagaría
 *  otro. Un cliente que ve US$ 1.100 y paga US$ 1.250 no vuelve.
 *
 *  Aquí se fusionan las dos fuentes con una regla clara:
 *
 *    Odoo manda en lo VENDIBLE  → precios, tramos, aforo, horarios, add-ons,
 *                                 upgrade de menú, máximo de personas.
 *    El front manda en lo CONTADO → fotos, descripciones, copy, cartas de
 *                                 menú, itinerario, FAQ. Nada de eso existe
 *                                 en Odoo y no tiene por qué.
 *
 *  SI ODOO NO CONTESTA SE PINTA LO ESTÁTICO. Es la misma decisión que en el
 *  calendario: con el backend caído, una ficha sin precios no vende nada,
 *  mientras que una que enseña la tarifa de ayer al menos deja llegar al
 *  checkout — y allí el precio SÍ lo pone el servidor, así que no se puede
 *  cobrar de menos.
 */
import type { Tour as TourOdoo, Variante, Tramo, Horario as HorarioOdoo, AddOn as AddOnOdoo } from './tipos'
import type { FichaTour, Horario, TramoPrecio, SubVarianteTour } from '@/data/tours'
import type { AddOn } from '@/lib/tarifas'
import type { Tour as TarjetaTour } from '@/data/home'
import { t } from '@/lib/i18n'
import { respaldoDeOdoo } from '@/data/catalogo-odoo.generado'

function aHorario(h: HorarioOdoo): Horario {
  return { hora: h.departure, regreso: h.back ?? '' }
}

/** [2026-12-03, Melvin] ¿La lista de tramos de un barco se puede pintar tal
 *  cual? Solo si, ordenada por `from`, cada tramo empieza justo donde acaba el
 *  anterior: sin solapes, sin huecos y con el único tramo abierto (`to: null`)
 *  al final.
 *
 *  POR QUÉ: el 2026-12-03 `/tours/private-charter` devolvía para CADA barco 16
 *  tramos mezclados: los suyos (Maite 1-8 US$ 625 + 9-20 US$ 99) y otros 14
 *  idénticos en los cuatro barcos (1-7 US$ 481,25 · 8-14 US$ 62,70 · 17+ US$
 *  52,25/persona…), que no son de ningún barco: parecen tarifas de otra lista
 *  (agencias/turoperador) que el endpoint no filtra. De ahí salían el «from
 *  US$ 481.25» igual para el Maite y los dos Forever Teresa, el «US$ 52.25
 *  /person» de la barra de móvil y el «Up to 999 guests» (un tramo `to: null`
 *  hacía infinito el aforo). Con tramos solapados no hay forma de saber cuál
 *  es el bueno, así que no se adivina: se pinta la tabla de respaldo. */
export function tramosCoherentes(tiers: Tramo[]): boolean {
  if (!tiers.length) return false
  const orden = [...tiers].sort((a, b) => a.from - b.from)
  return orden.every((t, i) => {
    if (t.to !== null && t.to < t.from) return false
    const siguiente = orden[i + 1]
    if (!siguiente) return true
    return t.to !== null && siguiente.from === t.to + 1
  })
}

/** Los tramos que se pintan para un barco: los de Odoo si son coherentes; si
 *  no, los de la foto de Odoo (`catalogo-odoo.generado.ts`) si lo son; si no,
 *  la tabla escrita en `data/tours.ts`. Ordenados por `desde`, porque
 *  `tramoDe` coge el primero que encaja. */
function tablaDeVariante(
  v: Variante,
  respaldo: Variante | undefined,
  estatica: SubVarianteTour | undefined,
): TramoPrecio[] {
  const fuente = tramosCoherentes(v.tiers)
    ? v.tiers
    : respaldo && tramosCoherentes(respaldo.tiers)
      ? respaldo.tiers
      : null
  if (fuente) return [...fuente].sort((a, b) => a.from - b.from).map(aTramo)
  return estatica?.tabla ?? [...v.tiers].sort((a, b) => a.from - b.from).map(aTramo)
}

function aTramo(t: Tramo): TramoPrecio {
  return {
    desde: t.from,
    hasta: t.to,
    precio: t.price,
    tipo: t.kind === 'group' ? 'grupo' : 'persona',
    ...(t.note ? { extra: t.note } : {}),
    ...(t.extra_per_pax ? { extraPorPax: t.extra_per_pax } : {}),
  }
}

// [2026-08-25, Samuel: «revisa idiomas en el addon, de fotos por ejemplo, no se
// traduce, creo es porque vienen de Odoo»] Exacto. El copy del front pasa por
// `traducible()` y se traduce; lo que llega de Odoo entraba tal cual, en
// ingles, y se quedaba en ingles con la web en espanol — el album de fotos era
// el caso visible porque es el unico add-on encendido por defecto.
//
// No hace falta traducir en Odoo: el diccionario se indexa POR EL INGLES
// (`lib/i18n/nucleo.ts`), asi que el texto que manda el backend ya es la clave.
// Se pasa por `t()` al fusionar y lo que no este traducido sigue saliendo en
// ingles, como en el resto del sitio.
function aAddOn(a: AddOnOdoo, estatico?: AddOn): AddOn {
  return {
    // Condicion por tamano de grupo (la comida del Maite): manda Odoo.
    ...(a.min_pax ? { desdePax: a.min_pax } : estatico?.desdePax ? { desdePax: estatico.desdePax } : {}),
    ...(a.max_pax ? { hastaPax: a.max_pax } : estatico?.hastaPax ? { hastaPax: estatico.hastaPax } : {}),
    // El id es el contrato con el resto del front (la franja de la langosta
    // apunta a un add-on por id), y es el mismo slug en los dos lados.
    id: a.slug,
    etiqueta: a.label ? t(a.label) : estatico?.etiqueta || a.slug,
    // [2026-12-03, Melvin] Si el extra es OBLIGATORIO y CUESTA dinero, manda la
    // descripción del front: la de Odoo para la comida del charter dice
    // «Lunch cooked on board, included with your booking.» mientras suma
    // US$ 25 por persona, y la ficha decía a la vez «incluida» y «+US$ 50».
    // Pendiente que el negocio confirme y se corrija el texto en Odoo.
    descripcion:
      (a.mandatory ?? estatico?.obligatorio) && a.price > 0 && estatico?.descripcion
        ? estatico.descripcion
        : a.description
          ? t(a.description)
          : estatico?.descripcion ?? '',
    base: a.base === 'group' ? 'grupo' : 'persona',
    precio: a.price,
    porDefecto: a.default_on,
    ...(a.mandatory ?? estatico?.obligatorio ? { obligatorio: true } : {}),
    // `nota` es copy del front (la langosta no hay de marzo a junio): se conserva.
    ...(estatico?.nota ? { nota: estatico.nota } : {}),
    // A qué barcos aplica lo decide Odoo si lo dice; si no, lo que ya sabía
    // el front (la langosta solo en los charters de 4 h, que son los que
    // llevan cocina flotante).
    ...(a.only_variants.length
      ? { soloSubVariantes: a.only_variants }
      : estatico?.soloSubVariantes
        ? { soloSubVariantes: estatico.soloSubVariantes }
        : {}),
  }
}

function aSubVariante(v: Variante, estatica?: SubVarianteTour, respaldo?: Variante): SubVarianteTour {
  return {
    id: v.slug,
    // [2026-10-14] Por `t()`: «Saona Island Catuano» sale de Odoo en inglés y
    // en español tiene que leerse «Isla Saona Catuano».
    nombre: v.name ? t(v.name) : estatica?.nombre || v.slug,
    descripcion: v.description ? t(v.description) : estatica?.descripcion ?? '',
    capacidad: v.capacity_label ? t(v.capacity_label) : estatica?.capacidad ?? '',
    // [2026-12-03, Melvin] Antes `v.tiers.map(aTramo)` sin mirar: ver
    // `tramosCoherentes`. Sin tramos en Odoo (eventos) sigue la estática.
    tabla: v.tiers.length ? tablaDeVariante(v, respaldo, estatica) : (estatica?.tabla ?? []),
    // El aforo REAL del barco es del front (copy aprobado, = la FAQ): Odoo manda
    // `capacity` 20 en el Maite y 120 en los Forever Teresa.
    ...(estatica?.aforoMaximo ? { aforoMaximo: estatica.aforoMaximo } : {}),
    // [2026-12-15] El catamarán de Saona es solo consulta: la fusión lo perdía y la ficha
    // enseñaba «Continue», abría el pedido y /pay lo rechazaba.
    ...(estatica?.soloConsulta ? { soloConsulta: true } : {}),
    // La foto es del front y se conserva siempre. [2026-12-12, Sr. Fernando: «el Follow Your
    // Dream no tiene la foto»] Un barco que solo existe en Odoo (sin entrada estática) usa la
    // `photo` de Odoo, que es el nombre de un archivo de /fotos. Saona y eventos la tienen vacía.
    ...(estatica?.foto ?? v.photo ? { foto: (estatica?.foto ?? v.photo) as string } : {}),
    ...(v.schedules.length
      ? { horarios: v.schedules.map(aHorario) }
      : estatica?.horarios
        ? { horarios: estatica.horarios }
        : {}),
    ...(v.duration_label ?? estatica?.duracion ? { duracion: v.duration_label ?? estatica?.duracion } : {}),
    ...(v.duration_hours ?? estatica?.duracionHoras
      ? { duracionHoras: v.duration_hours ?? estatica?.duracionHoras }
      : {}),
    // El itinerario, como la foto, es del front: Odoo no lo tiene.
    ...(estatica?.itinerario ? { itinerario: estatica.itinerario } : {}),
  }
}

/** La ficha del front con los números de Odoo encima. `odoo === null`
 *  (cargando, o el servidor no contesta) devuelve la ficha tal cual. */
export function fusionarFicha(
  ficha: FichaTour,
  odoo: TourOdoo | null,
  slug?: string,
): FichaTour {
  // [2026-08-31] SI ODOO NO CONTESTA, SE USA SU FOTO — no las tablas escritas a
  // mano. Derick: «no quiero lo actualices, quiero esté realmente conectado».
  //
  // Lo que se pinta con Odoo vivo ya salía de Odoo. Lo que no, era este camino:
  // caía en `ficha`, cuyas tablas alguien tenía que venir a copiar a mano cada
  // vez que cambiaba una tarifa. Ahora cae en la foto que genera
  // `npm run sync:tarifas`, así que también ese respaldo viene del backend.
  const foto = slug ? respaldoDeOdoo(slug) : null
  odoo = odoo ?? foto
  if (!odoo) return ficha
  const variantesFoto = new Map((foto?.variants ?? []).map((v) => [v.slug, v]))

  const addOnsPorId = new Map((ficha.addOns ?? []).map((a) => [a.id, a]))
  const addOns = odoo.addons.length
    ? odoo.addons.map((a) => aAddOn(a, addOnsPorId.get(a.slug)))
    : ficha.addOns

  // El precio de la franja de menú (la langosta) es el del MISMO add-on: se
  // busca por el id que ya declara el dato, no adivinando por nombre.
  const precioDeAddOn = (id?: string) =>
    id ? (addOns ?? []).find((a) => a.id === id)?.precio : undefined

  const subEstaticasPorId = new Map((ficha.subVariantes ?? []).map((s) => [s.id, s]))
  const subVariantes = odoo.variants.length
    ? odoo.variants.map((v) => aSubVariante(v, subEstaticasPorId.get(v.slug), variantesFoto.get(v.slug)))
    : ficha.subVariantes

  const menuBuffet = ficha.menuBuffet?.addOn
    ? {
        ...ficha.menuBuffet,
        addOn: {
          ...ficha.menuBuffet.addOn,
          precio: precioDeAddOn(ficha.menuBuffet.addOn.addOnId) ?? ficha.menuBuffet.addOn.precio,
        },
      }
    : ficha.menuBuffet

  const menuCharter = ficha.menuCharter
    ? {
        ...ficha.menuCharter,
        cartas: ficha.menuCharter.cartas.map((c) =>
          c.addOn
            ? { ...c, addOn: { ...c.addOn, precio: precioDeAddOn(c.addOn.addOnId) ?? c.addOn.precio } }
            : c,
        ),
      }
    : ficha.menuCharter

  return {
    ...ficha,
    horarios: odoo.schedules.length ? odoo.schedules.map(aHorario) : ficha.horarios,
    upgradePremium: odoo.premium_upgrade ?? ficha.upgradePremium,
    ...(subVariantes ? { subVariantes } : {}),
    ...(addOns ? { addOns } : {}),
    ...(menuBuffet ? { menuBuffet } : {}),
    ...(menuCharter ? { menuCharter } : {}),
  }
}

/** La tarjeta del tour (nombre, «desde US$», aforo) con los precios de Odoo.
 *  Es lo que ancla el «from US$ 99» del home y de la cabecera de la ficha. */
export function fusionarTarjeta(tarjeta: TarjetaTour, odoo: TourOdoo | null): TarjetaTour {
  // Mismo motivo que en `fusionarFicha`: el respaldo también sale de Odoo.
  odoo = odoo ?? respaldoDeOdoo(tarjeta.slug)
  if (!odoo) return tarjeta
  return {
    ...tarjeta,
    precioLight: odoo.adult_price ?? precioMasBajo(odoo) ?? tarjeta.precioLight,
    ...(odoo.child_price !== null ? { precioNino: odoo.child_price } : {}),
    maxPax: odoo.max_pax ?? tarjeta.maxPax,
  }
}

/** El «desde» de los tours que no tienen precio por adulto sino tabla por
 *  barco (charter, Saona): el tramo más barato POR PERSONA que exista, y si
 *  todos son de grupo, el total de grupo más bajo. Es exactamente lo que el
 *  cliente puede llegar a pagar como mínimo. */
function precioMasBajo(odoo: TourOdoo): number | null {
  // [2026-12-03, Melvin] Solo con tramos coherentes (ver `tramosCoherentes`):
  // con los 14 tramos ajenos que mandaba el charter, esto daba US$ 52,25.
  const foto = new Map((respaldoDeOdoo(odoo.slug)?.variants ?? []).map((v) => [v.slug, v]))
  const tramosDe = (v: Variante): Tramo[] => {
    if (tramosCoherentes(v.tiers)) return v.tiers
    const r = foto.get(v.slug)
    return r && tramosCoherentes(r.tiers) ? r.tiers : []
  }
  const tramos = [...(odoo.tiers ?? []), ...odoo.variants.flatMap(tramosDe)]
  if (!tramos.length) return null
  const porPersona = tramos.filter((t) => t.kind === 'person').map((t) => t.price)
  if (porPersona.length) return Math.min(...porPersona)
  return Math.min(...tramos.map((t) => t.price))
}

/** La lista de tarjetas del sitio (home, menú y pie) contra el catálogo
 *  publicado en Odoo.
 *
 *  Hace dos cosas y ninguna más:
 *
 *  1. **Quita lo que Odoo ya no publica.** Despublicar un tour en el
 *     back-office lo saca de la web sin tocar código. Al revés no: un tour
 *     publicado en Odoo que no tenga tarjeta aquí NO aparece solo, porque la
 *     tarjeta necesita foto, copy y ficha, y eso no vive en Odoo. Sale
 *     avisado en `npm run qa:catalogo` para que nadie lo dé por publicado.
 *  2. **Pone el «desde US$» de verdad**, pero solo donde ya había precio: los
 *     productos que se cotizan (bodas, corporativo) enseñan su CTA sin cifra a
 *     propósito, y no se les inventa una.
 *
 *  Si Odoo no contesta (`catalogo === null`) devuelve la lista intacta. */
export function fusionarLista(tarjetas: TarjetaTour[], catalogo: TourOdoo[] | null): TarjetaTour[] {
  if (!catalogo) return tarjetas
  const porSlug = new Map(catalogo.map((t) => [t.slug, t]))
  return tarjetas
    .filter((t) => porSlug.has(t.slug))
    .map((t) => {
      const odoo = porSlug.get(t.slug)!
      const fusionada = fusionarTarjeta(t, odoo)
      // Los que se cotizan siguen sin precio: `precioLight: null` es una
      // decisión de producto, no un dato que falte.
      return t.precioLight === null ? { ...fusionada, precioLight: null } : fusionada
    })
}
