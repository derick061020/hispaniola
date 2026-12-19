import { idiomaUI, rutaEnIdioma } from '@/lib/i18n'
// Constructores de datos estructurados (schema.org). Todo sale de src/data/*
// — nunca se inventa un dato que el sitio no muestre ya en algún lado.
import type { Tour } from '@/data/home'
import type { FichaTour, PreguntaTour } from '@/data/tours'
import { DOMINIO } from './dominio'
import schemaHomeMiguel from './schema-home-miguel.json'

// [2026-12-02, Auditoría SEO] El dominio definitivo, no el del navegador: ver lib/seo/dominio.ts.
const SITIO = () => DOMINIO
// [2026-12-02, URLs /es/] Las URL de PÁGINA (no las de fotos) en el idioma que se pinta:
// el Product de /es/tours/coral-quest apunta a /es/tours/coral-quest.
const pagina = (ruta: string) => `${DOMINIO}${rutaEnIdioma(ruta, idiomaUI())}`

/** Organización — se monta una vez, en la home.
 *  [2026-12-04, Miguel (Gerencia): «insertar esta etiqueta JSON en el head de la web
 *  para indexar en las IA»] Es su @graph (LocalBusiness, horario, WebSite, WebPage,
 *  catálogo de excursiones) tal cual lo mandó, aplicado por orden de Derick. A su
 *  LocalBusiness se le suman logo, coordenadas y la valoración que ya publicaba la web
 *  (mismo 4.9 / 5.720 de las fichas), para no perderlos. */
export function schemaOrganizacion() {
  const datos = JSON.parse(JSON.stringify(schemaHomeMiguel)) as { '@graph': Record<string, unknown>[] }
  // [2026-12-18, Gerencia (Sr. Fernando), «Semana 2 SEO»] El nodo #empresa es
  // ahora el del documento (LocalBusiness + TouristAttraction, teléfono
  // principal el de WhatsApp, el 800 como TollFree para US/CA, dirección
  // oficial con 23000, foundingDate, horario y sameAs). Se busca por @id: el
  // @type ya es una lista. SIN aggregateRating: Google no enseña las estrellas
  // que una empresa marca sobre sí misma; el total de reseñas va en el texto
  // visible. Las coordenadas ya vienen en el JSON; aquí solo se suma el logo.
  const empresa = datos['@graph'].find((n) => n['@id'] === `${SITIO()}/#empresa`)
  if (empresa) {
    Object.assign(empresa, { image: `${SITIO()}/marca/logo.png` })
  }
  return datos
}

/** Un tour bookeable (Product es el tipo con más soporte real de rich
 *  results, incluido el de 'TouristTrip' que schema.org sugiere pero Google
 *  soporta peor). Isla Saona v3 (2026-07-17): cuando `ficha` tiene
 *  `subVariantes` (Saona: speedboat / fishing / catamarán), el `offers` pasa
 *  a ser un `AggregateOffer` con low/high + lista de Offer por tramo — más fiel
 *  a la web del cliente que el único `precioLight` que ven los otros tours.
 *  Para los tours sin subVariantes se mantiene un único Offer con `precioLight`
 *  (el ancla del widget). */
export function schemaTour(tour: Tour, ficha?: FichaTour) {
  const base = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: tour.nombre,
    description: tour.descripcionCorta,
    image: `${SITIO()}/fotos/${tour.foto}.webp`,
    url: `${pagina(`/tours/${tour.slug}`)}`,
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: String(tour.rating),
      reviewCount: String(tour.resenas),
    },
  }

  // Con subVariantes (Saona): AggregateOffer con todos los tramos.
  if (ficha?.subVariantes && ficha.subVariantes.length > 0) {
    const precios: number[] = []
    const tramos: Array<Record<string, unknown>> = []
    for (const v of ficha.subVariantes) {
      for (const t of v.tabla) {
        // Para el schema publicamos el precio POR PERSONA cuando es
        // tramo-por-persona, y el total del grupo cuando es fijo (precio real
        // que pagaría alguien con `t.desde` pax).
        const precioPublicado = t.tipo === 'persona' ? t.precio : t.precio
        precios.push(precioPublicado)
        tramos.push({
          '@type': 'Offer',
          name: `${v.nombre} · ${t.desde}${t.hasta === null ? '+' : `-${t.hasta}`} pax`,
          price: String(precioPublicado),
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
          url: `${pagina(`/tours/${tour.slug}`)}`,
        })
      }
    }
    return {
      ...base,
      offers: {
        '@type': 'AggregateOffer',
        lowPrice: String(Math.min(...precios)),
        highPrice: String(Math.max(...precios)),
        priceCurrency: 'USD',
        offerCount: String(tramos.length),
        offers: tramos,
      },
    }
  }

  // Sin subVariantes: tarifa dual (Snorkel Lovers, v3 2026-07-17) o un
  // único Offer con precioLight (modelo clásico).
  if (tour.precioLight !== null) {
    if (tour.precioNino !== null && tour.precioNino !== undefined) {
      return {
        ...base,
        offers: {
          '@type': 'AggregateOffer',
          lowPrice: String(tour.precioNino),
          highPrice: String(tour.precioLight),
          priceCurrency: 'USD',
          offerCount: '2',
          offers: [
            {
              '@type': 'Offer',
              name: 'Adult',
              price: String(tour.precioLight),
              priceCurrency: 'USD',
              availability: 'https://schema.org/InStock',
              url: `${pagina(`/tours/${tour.slug}`)}`,
            },
            {
              '@type': 'Offer',
              name: 'Child',
              price: String(tour.precioNino),
              priceCurrency: 'USD',
              availability: 'https://schema.org/InStock',
              url: `${pagina(`/tours/${tour.slug}`)}`,
            },
          ],
        },
      }
    }
    return {
      ...base,
      offers: {
        '@type': 'Offer',
        price: String(tour.precioLight),
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        url: `${pagina(`/tours/${tour.slug}`)}`,
      },
    }
  }

  // Sin precio (consulta): no se publica `offers` — no hay precio real.
  return base
}

/** FAQPage — misma forma {p,r} que usan FAQ_HOME (data/home.ts) y
 *  ficha.faqTour (data/tours.ts), así que sirve para ambas secciones. */
export function schemaFaq(items: PreguntaTour[] | { p: string; r: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.p,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.r,
      },
    })),
  }
}

/** ItemList — la página índice /tours-and-events (2026-10-02, pedido de
 *  marketing por SEO). Le dice a Google que esa URL es un CATÁLOGO y cuáles
 *  son sus fichas, en el orden en que se pintan; es lo que habilita el
 *  carrusel de resultados para listados. Cada elemento es solo nombre + URL:
 *  el detalle (precio, rating) ya lo declara la propia ficha con
 *  `schemaTour`, y repetirlo aquí sería mantenerlo en dos sitios. */
export function schemaListado(nombre: string, items: { nombre: string; ruta: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: nombre,
    inLanguage: idiomaUI(),
    numberOfItems: items.length,
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.nombre,
      url: pagina(item.ruta),
    })),
  }
}
