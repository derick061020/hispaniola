/** Escribe `public/sitemap.xml` a partir de las rutas y los datos reales.
 *
 *  [2026-09-01] Derick: «actualiza el sitemap, y arregla el seo para que sea
 *  limpio».
 *
 *  Estaba mantenido a mano —lo decia su propia cabecera— y ya habia derivado:
 *
 *    · Listaba las cuatro paginas legales, que son `noindex`. Un sitemap que
 *      anuncia URLs marcadas «no me indexes» es una contradiccion que Google
 *      reporta como error en Search Console.
 *    · No listaba los articulos del blog, que si son indexables y son
 *      justamente el contenido que atrae busquedas.
 *    · No traia `lastmod`, asi que ningun rastreador sabia que habia cambiado.
 *
 *  Ahora se genera: las rutas salen de esta lista y los detalles (tours,
 *  eventos, articulos) de los mismos datos que pinta la web. Añadir un tour o
 *  un articulo lo mete en el sitemap solo.
 *
 *  Corre dentro de `npm run build` (postbuild), antes del .htaccess.
 */
import { writeFileSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { build } from 'rolldown'
import { blogOdoo } from './blog-odoo.mjs'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = join(RAIZ, 'src')
const DOMINIO = 'https://hispaniolaaquaticadventures.com'

async function datos(fichero, nombres) {
  const { output } = await build({
    write: false,
    input: join(SRC, 'data', fichero),
    resolve: { alias: { '@': SRC } },
    // [2026-12-01] `codeSplitting: false`: los datos importan lib/i18n, que
    // desde la auditoría de rendimiento pide el diccionario español con un
    // import() dinámico; aquí se quiere UN solo fichero que importar desde Node.
    output: { format: 'esm', codeSplitting: false },
    logLevel: 'silent',
  })
  const mod = await import(`data:text/javascript;base64,${Buffer.from(output[0].code).toString('base64')}`)
  return nombres.map((n) => mod[n])
}

// Rutas fijas indexables. NO estan aqui, a proposito:
//   · /book/*, /my-booking, /account y las de gracias — transaccionales, van
//     `indexable={false}` en su propio <Meta>.
//   · /travel-agents — el registro de agentes, `noindex` desde el 18/12.
//   · /legal/* — tambien `noindex`: son documentos de servicio, no contenido
//     que deba competir en buscadores.
//   · /fundaciones — `Disallow` en robots.txt.
//   · Los alias en espanol (/nosotros, /sostenibilidad, /reserva-directa…) —
//     son 301 hacia su ruta en ingles, y un sitemap no debe listar URLs que
//     redirigen.
const FIJAS = [
  ['/', 1.0, 'weekly'],
  // [2026-09-08] El catalogo de tours en su propia pagina. Prioridad 0.9,
  // la misma que cada ficha: es la puerta de entrada de quien busca
  // «hispaniola tours» y hasta hoy caia en un 404.
  ['/tours', 0.9, 'weekly'],
  // Y el de eventos, por lo mismo (prioridad 0.8, la de sus landings).
  ['/events', 0.8, 'weekly'],
  // [2026-10-02, pedido de marketing] Tours y eventos en una sola pagina.
  // 0.9, como /tours: es la pagina de destino de campañas y la que recoge
  // la busqueda general («tours and events punta cana»).
  ['/tours-and-events', 0.9, 'weekly'],
  ['/competitive-advantage', 0.8, 'monthly'],
  ['/foundation', 0.6, 'monthly'],
  ['/crew', 0.6, 'monthly'],
  ['/facilities', 0.6, 'monthly'],
  ['/fleet', 0.7, 'monthly'],
  ['/food-and-bar', 0.7, 'monthly'],
  ['/faq', 0.6, 'monthly'],
  ['/guides', 0.7, 'weekly'],
  ['/blog', 0.7, 'weekly'],
  ['/contact', 0.6, 'monthly'],
  // [2026-12-18, Gerencia, informe de Bing] /travel-agents (registro de
  // agentes) ya no entra: va noindex (pages/agentes.tsx).
  ['/careers', 0.4, 'monthly'],
  ['/marine-park', 0.6, 'monthly'],
  ['/underwater-museum', 0.7, 'monthly'],
  // [2026-12-02, Auditoría SEO] Faltaba: es indexable y está en el menú.
  ['/why-book-direct', 0.7, 'monthly'],
]

const [TOURS] = await datos('home.ts', ['TOURS'])
// `EVENTOS` es un mapa por slug; `EVENTOS_ORDEN` es la lista, que es lo que
// se necesita aqui y ademas respeta el orden con que se publican.
const [EVENTOS] = await datos('eventos.ts', ['EVENTOS_ORDEN'])
// [2026-12-02, Auditoría SEO de Miguel: «18 de los 19 artículos del sitemap no
// tienen cuerpo, los 5 que sí lo tienen no están en el sitemap»] Solo entran
// los artículos con texto: los de este repo con `cuerpo` y los publicados en
// Odoo (pedidos a la API al compilar, sin los `noindex` ni el de prueba). Los
// «en redacción» van `noindex` en su página y vuelven solos cuando lo tengan.
const [ARTICULOS_TODOS, tieneCuerpo] = await datos('blog.ts', ['ARTICULOS', 'tieneCuerpo'])
const ARTICULOS = ARTICULOS_TODOS.filter(tieneCuerpo)
const { lista: ODOO } = await blogOdoo()
// [2026-11-24] Las dos landings de Fiesta on Deck (/events/fiesta-on-deck-*).
const [SLUGS_FOD, FIESTAS_ON_DECK] = await datos('fiesta-on-deck.ts', ['SLUGS_FOD', 'FIESTAS_ON_DECK'])
// [2026-11-27, Guía SEO de fotografías] Sitemap de IMÁGENES: cada ficha y cada
// evento declaran sus fotos (<image:image>), para que Google las asocie a su
// página aunque la galería se pinte con JS. Solo `image:loc`: Google retiró en
// 2022 los campos caption/title del sitemap; el texto vive en el alt del <img>.
const [FICHAS] = await datos('tours.ts', ['FICHAS'])
const fotosDe = {}
const anota = (ruta, nombres) => {
  const lista = (fotosDe[ruta] ??= [])
  for (const n of nombres) if (n && !lista.includes(n)) lista.push(n)
}
for (const t of TOURS) {
  const ficha = FICHAS[t.slug]
  anota(`/tours/${t.slug}`, [t.foto, ...(ficha?.galeriaCompleta ?? [])])
}
for (const e of EVENTOS) {
  anota(`/events/${e.slug}`, [e.foto, ...(e.galeria ?? []), ...(e.fotosMenu ?? []), ...(e.formatos ?? []).map((f) => f.foto)])
}
for (const slug of SLUGS_FOD) {
  const f = FIESTAS_ON_DECK[slug]
  anota(
    `/events/${slug}`,
    [f.sonido.foto.foto, f.comida.foto.foto, ...f.galeria.fotos.map((x) => x.foto)].map((n) => `fiesta-on-deck/${n}`),
  )
}

const urls = [
  ...FIJAS.map(([ruta, prioridad, frecuencia]) => ({ ruta, prioridad, frecuencia })),
  ...TOURS.map((t) => ({ ruta: `/tours/${t.slug}`, prioridad: 0.9, frecuencia: 'weekly' })),
  ...EVENTOS.map((e) => ({ ruta: `/events/${e.slug}`, prioridad: 0.8, frecuencia: 'monthly' })),
  ...SLUGS_FOD.map((slug) => ({ ruta: `/events/${slug}`, prioridad: 0.8, frecuencia: 'monthly' })),
  // Los artículos solo existen en inglés (ver abajo, URLs /es/).
  ...ARTICULOS.map((a) => ({ ruta: `/blog/${a.slug}`, prioridad: 0.6, frecuencia: 'monthly', soloEn: true })),
  ...ODOO.filter((p) => !ARTICULOS_TODOS.some((a) => a.slug === p.slug)).map((p) => ({
    ruta: `/blog/${p.slug}`,
    prioridad: 0.6,
    frecuencia: 'monthly',
    lastmod: p.date || undefined,
    soloEn: true,
  })),
]

// [2026-12-02, Samuel: URLs en español bajo /es/] Cada página con versión
// española entra DOS veces —la inglesa y la /es/— y las dos declaran a las dos
// con <xhtml:link rel="alternate" hreflang>, más x-default a la inglesa (lo
// mismo que llevan en su <head>). Los artículos del blog no: Odoo solo los
// tiene en inglés y no se inventan traducciones.
const aES = (ruta) => (ruta === '/' ? '/es/' : `/es${ruta}`)
for (const u of [...urls]) {
  if (u.soloEn) continue
  u.rutaEs = aES(u.ruta)
  urls.push({ ...u, ruta: u.rutaEs, rutaEn: u.ruta, fotosDeRuta: u.ruta })
  u.rutaEn = u.ruta
}

// Una URL repetida en el sitemap es ruido; se avisa en vez de colarla.
const vistas = new Set()
for (const u of urls) {
  if (vistas.has(u.ruta)) {
    console.error(`sitemap: la ruta ${u.ruta} sale dos veces`)
    process.exit(1)
  }
  vistas.add(u.ruta)
}

const hoy = new Date().toISOString().slice(0, 10)
const cuerpo = urls
  .map(
    (u) => `  <url>
    <loc>${DOMINIO}${u.ruta}</loc>
    <lastmod>${u.lastmod ?? hoy}</lastmod>
    <changefreq>${u.frecuencia}</changefreq>
    <priority>${u.prioridad.toFixed(1)}</priority>${
      u.rutaEs
        ? `\n    <xhtml:link rel="alternate" hreflang="en" href="${DOMINIO}${u.rutaEn}"/>` +
          `\n    <xhtml:link rel="alternate" hreflang="es" href="${DOMINIO}${u.rutaEs}"/>` +
          `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${DOMINIO}${u.rutaEn}"/>`
        : ''
    }${(fotosDe[u.fotosDeRuta ?? u.ruta] ?? [])
      .map((n) => `\n    <image:image><image:loc>${DOMINIO}/fotos/${n}.webp</image:loc></image:image>`)
      .join('')}
  </url>`,
  )
  .join('\n')

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!--
  GENERADO por scripts/genera-sitemap.mjs — NO EDITAR A MANO.
  Se rehace en cada \`npm run build\` desde las rutas y los datos reales.
  Lo que NO entra y por que, en la cabecera de ese script.
-->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${cuerpo}
</urlset>
`

writeFileSync(join(RAIZ, 'public', 'sitemap.xml'), xml)
// El build ya copio `public/` a `dist/`, asi que hay que dejarlo tambien alli.
try {
  writeFileSync(join(RAIZ, 'dist', 'sitemap.xml'), xml)
} catch {
  /* sin dist (ejecucion suelta): basta con public */
}

console.log(
  `sitemap.xml: ${urls.length} URLs ` +
    `(${FIJAS.length} fijas + ${TOURS.length} tours + ${EVENTOS.length} eventos + ${SLUGS_FOD.length} fiesta on deck + ${ARTICULOS.length} articulos con cuerpo + ${ODOO.length} de Odoo; ${urls.filter((u) => u.rutaEn && u.ruta !== u.rutaEn).length} de ellas en /es/)`,
)
