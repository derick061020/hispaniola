/** Escribe `dist/llms.txt`: la ficha del negocio para agentes y buscadores de IA.
 *
 *  [2026-12-02, Samuel: PageSpeed móvil 90+, Accesibilidad ~100 y «Agentic
 *  Browsing» 100 en Lighthouse 13] Playbook: Cerebro/playbooks/
 *  pagespeed-seo-y-agentes-en-spa.md, paso 2.
 *
 *  `llms.txt` es Markdown con UN H1, una cita `>` que explica el negocio y
 *  listas de enlaces (Lighthouse exige H1 y al menos un enlace). Se GENERA en
 *  cada build desde los mismos datos que pinta la web —precios «desde»,
 *  duraciones, horarios, títulos SEO por ruta— para que no se desincronice:
 *  si cambia un precio en data/home.ts, cambia aquí en el siguiente build.
 *  Nada de este fichero es copy nuevo: cada frase sale de los datos o del
 *  copy aprobado que ya está publicado en la web.
 *
 *  Va a `dist/` (no a `public/`): es un producto del build, como el sitemap
 *  de las fotos, y así nadie lo edita a mano.
 *  Corre en `postbuild`, antes del .htaccess.
 */
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { build } from 'rolldown'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = join(RAIZ, 'src')
const DOMINIO = 'https://hispaniolaaquaticadventures.com'

// Mismo cargador que genera-sitemap.mjs: empaqueta el fichero de datos y lo importa.
async function datos(fichero, nombres) {
  const { output } = await build({
    write: false,
    input: join(SRC, 'data', fichero),
    resolve: { alias: { '@': SRC } },
    output: { format: 'esm', codeSplitting: false },
    logLevel: 'silent',
  })
  const mod = await import(`data:text/javascript;base64,${Buffer.from(output[0].code).toString('base64')}`)
  return nombres.map((n) => mod[n])
}

const [TOURS, CONTACTO] = await datos('home.ts', ['TOURS', 'CONTACTO'])
const [FICHAS] = await datos('tours.ts', ['FICHAS'])
const [EVENTOS] = await datos('eventos.ts', ['EVENTOS_ORDEN'])
const [SEO_POR_RUTA] = await datos('seo.ts', ['SEO_POR_RUTA'])

const url = (ruta) => `${DOMINIO}${ruta}`
const usd = (n) => `US$${n}`
/** Los horarios de la ficha (`{ hora, regreso }`), si los tiene. */
const horarios = (ficha) =>
  (ficha?.horarios ?? [])
    .map((h) => (h && typeof h === 'object' && h.hora ? (h.regreso ? `${h.hora}–${h.regreso}` : h.hora) : null))
    .filter(Boolean)

const lineas = [
  '# Hispaniola Aquatic Adventures',
  '',
  `> ${SEO_POR_RUTA['/'].descripcion} Catamaran tours, private charters and celebrations at sea in Punta Cana, Dominican Republic.`,
  '',
  'Prices shown are "from" prices in US dollars as published on the website; the final price is calculated by the booking system at checkout. Reservations are confirmed with a 25% deposit, with free cancellation up to 7 days before the trip.',
  '',
  '## Tours',
  '',
]

for (const t of TOURS) {
  const ficha = FICHAS[t.slug]
  const datosTour = [
    // «Full day» de chip y «Full day (8 hours)» de duración dirían lo mismo dos veces.
    ...[t.audienciaChip, ficha?.duracion ?? t.duracionCorta].filter(
      (x, i, a) => i === 0 || !String(x).toLowerCase().startsWith(String(a[0]).toLowerCase()),
    ),
    t.precioLight != null ? `from ${usd(t.precioLight)}` : null,
    t.maxPax ? `up to ${t.maxPax} guests` : null,
    horarios(ficha).length ? `departures ${horarios(ficha).join(', ')}` : null,
  ].filter(Boolean)
  lineas.push(`- [${t.nombre}](${url(`/tours/${t.slug}`)}): ${t.descripcionCorta} (${datosTour.join(' · ')})`)
  lineas.push(`  - Book online: ${url(`/book/${t.slug}`)}`)
}

lineas.push('', '## Events and celebrations', '')
for (const e of EVENTOS) {
  const seo = SEO_POR_RUTA[`/events/${e.slug}`]
  lineas.push(`- [${e.titulo ?? e.nombre}](${url(`/events/${e.slug}`)})${seo ? `: ${seo.descripcion}` : ''}`)
}

// Las páginas principales del menú (mismas rutas que FIJAS en genera-sitemap.mjs).
// Si la ruta tiene título SEO propio en data/seo.ts, se usa con su descripción.
const PRINCIPALES = [
  ['/tours-and-events', 'Tours and events: full catalogue with availability'],
  ['/tours', 'Catamaran tours'],
  ['/events', 'Events at sea'],
  ['/underwater-museum', 'Underwater museum'],
  ['/marine-park', 'Marine park'],
  ['/fleet', 'Fleet'],
  ['/food-and-bar', 'Food and bar'],
  ['/competitive-advantage', 'Why book direct'],
  ['/faq', 'Frequently asked questions'],
  ['/guides', 'Travel guides'],
  ['/blog', 'Blog'],
  ['/travel-agents', 'Travel agents'],
  ['/contact', 'Contact'],
]
lineas.push('', '## Key pages', '')
for (const [ruta, nombre] of PRINCIPALES) {
  const seo = SEO_POR_RUTA[ruta]
  lineas.push(`- [${seo?.titulo ?? nombre}](${url(ruta)})${seo ? `: ${seo.descripcion}` : ''}`)
}

lineas.push(
  '',
  '## Contact',
  '',
  `- [Contact page](${url('/contact')})`,
  '- Phone: +1-829-305-2804',
  ...(CONTACTO?.email ? [`- Email: ${CONTACTO.email}`] : []),
  '- Location: Punta Cana, Dominican Republic',
  '',
  '## For agents',
  '',
  '- Booking pages (/book/…) let a person choose date, guests and options; payment always requires the human customer to confirm.',
  `- [Sitemap](${url('/sitemap.xml')})`,
  '',
)

writeFileSync(join(RAIZ, 'dist', 'llms.txt'), lineas.join('\n'))
console.log(`llms.txt generado: ${TOURS.length} tours, ${EVENTOS.length} eventos`)
