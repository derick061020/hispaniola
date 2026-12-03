import { useEffect } from 'react'
import { SEO_POR_RUTA } from '@/data/seo'
import { idiomaUI } from '@/lib/i18n'
import { DOMINIO } from '@/lib/seo/dominio'

// Meta tags por ruta — sin librería (react-helmet no hace falta): React 19
// renderiza <title>/<meta>/<link> en cualquier punto del árbol y los eleva
// solo al <head> automáticamente (dedup de <title> incluido).
//
// ⚠️ Límite conocido, documentado en PLAN-LANZAMIENTO.md Bloque E: esto es una
// SPA 100% client-side, sin SSR/prerender. Sirve perfecto para el <title> de
// la pestaña y para crawlers que ejecutan JS (Googlebot). Los scrapers de
// vista previa social que NO ejecutan JS (WhatsApp, Facebook, muchos more)
// solo ven los OG/Twitter tags ESTÁTICOS de index.html — que son genéricos de
// home, no los de esta página — hasta que se resuelva la decisión de
// SSR/prerender (Bloque 0.3). Por eso este componente NO repite og:*/twitter:*
// (evita duplicarlos contra los estáticos): solo title/description/canonical,
// que sí llegan limpios a quien ejecuta JS.
//
// [2026-12-02, Auditoría SEO de Miguel] El Bloque 0.3 ya está: scripts/
// prerender.mjs pinta cada ruta indexable en Node y escribe en su HTML el
// <head> estático (título, descripción, canonical, og:*, twitter:*) con lo que
// este componente deja en `__HAA_META__`. Los og:*/twitter:* siguen sin
// pintarse desde aquí: los escribe el prerender, una vez, por ruta.
type Props = {
  titulo: string
  descripcion: string
  /** Ruta absoluta desde la raíz, p. ej. '/tours/caribbean-escape'. */
  ruta: string
  /** false = noindex,nofollow (páginas internas tipo /fundaciones). */
  indexable?: boolean
  /** [2026-11-26, Sr. Fernando] Imagen principal de la página (ruta desde la
   *  raíz, p. ej. '/fotos/party-boat-punta-cana.webp') y su texto alternativo.
   *  Se declara como og:image y como `primaryImageOfPage` (schema.org WebPage):
   *  es lo que Google mira para elegir la miniatura del resultado.
   *  [2026-12-02] También admite una URL absoluta (portadas de Odoo). */
  imagen?: string
  imagenAlt?: string
  /** [2026-12-02, Auditoría SEO de Miguel] Título y descripción para
   *  buscadores escritos en el gestor (los artículos de Odoo traen su
   *  `meta_title`/`meta_description`). Se usan TAL CUAL, sin añadir la marca,
   *  y mandan sobre SEO_POR_RUTA y sobre `titulo`/`descripcion`. */
  tituloSeo?: string
  descripcionSeo?: string
}

/** Lo que el prerender (scripts/prerender.mjs) necesita para escribir el
 *  <head> estático de cada ruta. Solo se rellena al pintar en Node. */
export type DatosMeta = {
  titulo: string
  descripcion: string
  url: string
  indexable: boolean
  imagen?: string
  imagenAlt?: string
}

const NOMBRE_SITIO = 'Hispaniola Aquatic Adventures'

// [2026-12-02, Auditoría SEO de Miguel: «faltan BlogPosting y BreadcrumbList»]
// Migas de pan para buscadores. NO se pintan: el breadcrumb visible se retiró
// de los heros (ver cabecera-articulo.tsx) y el diseño no cambia. Solo las
// secciones con índice propio tienen escalón intermedio; el resto de páginas
// cuelga directamente de la home.
const SECCIONES: Record<string, string> = { tours: 'Tours', events: 'Events', blog: 'Blog' }

function migas(ruta: string, nombre: string) {
  const partes = ruta.split('/').filter(Boolean)
  if (partes.length === 0) return null
  const lista = [{ nombre: 'Home', url: `${DOMINIO}/` }]
  if (partes.length > 1 && SECCIONES[partes[0]]) lista.push({ nombre: SECCIONES[partes[0]], url: `${DOMINIO}/${partes[0]}` })
  lista.push({ nombre, url: `${DOMINIO}${ruta}` })
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: lista.map((m, i) => ({ '@type': 'ListItem', position: i + 1, name: m.nombre, item: m.url })),
  }
}

const absoluta = (src: string) => (/^https?:\/\//.test(src) ? src.replace(/^http:/, 'https:') : `${DOMINIO}${src}`)

export function Meta({ titulo, descripcion, ruta, indexable = true, imagen, imagenAlt, tituloSeo, descripcionSeo }: Props) {
  // [2026-12-02, Auditoría SEO] Dominio definitivo, no `window.location`: ver lib/seo/dominio.ts.
  const url = `${DOMINIO}${ruta}`
  // [2026-10-23, Marketing, SEO punto 3] Las rutas con texto de buscador
  // escrito por Marketing lo usan tal cual (ya incluye la marca donde cabe).
  // Solo en inglés: es la web que lee Google.
  const seo = idiomaUI() === 'en' ? SEO_POR_RUTA[ruta] : undefined
  const tituloFinal = tituloSeo || (seo ? seo.titulo : `${titulo} · ${NOMBRE_SITIO}`)
  const descripcionFinal = descripcionSeo || seo?.descripcion || descripcion
  const imagenAbs = imagen ? absoluta(imagen) : undefined
  const miga = indexable ? migas(ruta, titulo) : null

  // Pintando en Node (prerender): se deja apuntado para el <head> estático.
  if (typeof window === 'undefined') {
    ;(globalThis as { __HAA_META__?: DatosMeta }).__HAA_META__ = {
      titulo: tituloFinal,
      descripcion: descripcionFinal,
      url,
      indexable,
      imagen: imagenAbs,
      imagenAlt,
    }
  }

  return (
    <>
      <title>{tituloFinal}</title>
      <meta name="description" content={descripcionFinal} />
      <link rel="canonical" href={url} />
      {indexable ? null : <meta name="robots" content="noindex, nofollow" />}
      {miga ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(miga) }} /> : null}
      {imagenAbs ? (
        <>
          <OgImagen src={imagenAbs} alt={imagenAlt} />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'WebPage',
                url,
                name: tituloFinal,
                primaryImageOfPage: {
                  '@type': 'ImageObject',
                  url: imagenAbs,
                  ...(imagenAlt ? { caption: imagenAlt } : {}),
                },
              }).replace(/</g, '\u003c'),
            }}
          />
        </>
      ) : null}
    </>
  )
}


/** El og:image ESTÁTICO de index.html (el de la home) se SUSTITUYE en vez de
 *  añadir un segundo: con dos, los lectores se quedan con el primero, que era
 *  el genérico. Al salir de la página se restaura. */
function OgImagen({ src, alt }: { src: string; alt?: string }) {
  useEffect(() => {
    const tag = document.head.querySelector<HTMLMetaElement>('meta[property="og:image"]')
    const previo = tag?.content
    let creado: HTMLMetaElement | null = null
    if (tag) tag.content = src
    else {
      creado = document.createElement('meta')
      creado.setAttribute('property', 'og:image')
      creado.content = src
      document.head.appendChild(creado)
    }
    let altTag = document.head.querySelector<HTMLMetaElement>('meta[property="og:image:alt"]')
    const altPrevio = altTag?.content
    let altCreado = false
    if (alt) {
      if (!altTag) {
        altTag = document.createElement('meta')
        altTag.setAttribute('property', 'og:image:alt')
        document.head.appendChild(altTag)
        altCreado = true
      }
      altTag.content = alt
    }
    return () => {
      if (creado) creado.remove()
      else if (tag && previo !== undefined) tag.content = previo
      if (altCreado) altTag?.remove()
      else if (altTag && altPrevio !== undefined) altTag.content = altPrevio
    }
  }, [src, alt])
  return null
}
