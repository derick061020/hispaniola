/** Prerender de la cabecera de la home + CSS crítico en línea.
 *
 *  [2026-12-02, Samuel: PageSpeed móvil 90+ sin tocar el diseño] Playbook:
 *  Cerebro/playbooks/pagespeed-seo-y-agentes-en-spa.md, pasos 3 y 4.
 *
 *  Antes, `dist/index.html` llegaba con `<div id="root"></div>` vacío y la
 *  hoja de estilos bloqueando el pintado: nada se veía hasta descargar y
 *  ejecutar React (FCP 3,2 s y LCP 4,7 s en el Lighthouse móvil del 02/12).
 *  Después de `vite build`, este script deja DOS HTML:
 *
 *  · `dist/index.html` → SOLO la home (`/`). Lleva dentro de `#root` la
 *    cabecera (topbar + nav + hero) pintada por React en Node con los mismos
 *    componentes de producción (src/prerender/home-estatica.tsx), el CSS que
 *    necesita esa cabecera EN LÍNEA (beasties) y el resto de la hoja cargando
 *    sin bloquear. El titular y el poster del vídeo pintan con el HTML, antes
 *    del JS. Cuando llega React, `createRoot().render()` sustituye ese HTML
 *    por el árbol vivo, idéntico en su primer render.
 *
 *  · `dist/app.html` → el HTML de siempre (sin prerender), para TODAS las
 *    demás rutas: es el destino de la regla SPA en `.htaccess` y `vercel.json`.
 *    Si las otras rutas recibieran index.html, verían un instante el hero de
 *    la home antes de su propia página.
 *
 *  [2026-12-02, URLs /es/] LO DE ABAJO YA NO VALE: el español tiene sus
 *  propias URL (/es/…) y su propio HTML (paso 5); index.html es solo la home
 *  inglesa y ya no lleva la segunda cabecera. Se deja como historia.
 *
 *  EL ESPAÑOL (hasta el 02/12): index.html es el mismo para todos, y el idioma se decide en el
 *  navegador (script del <head>). La cabecera en español va como texto en un
 *  `<script type="text/plain">` (inerte: no baja imágenes, no duplica ids, ni
 *  siquiera se construye como DOM) y un script en
 *  línea, justo detrás de `#root`, la cambia ANTES del primer pintado si el
 *  visitante entra en español. Así nadie ve un destello del otro idioma.
 *
 *  Corre en `postbuild`, antes de genera-htaccess.mjs (que copia app.html
 *  como 404.html).
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { createServer } from 'vite'
import Beasties from 'beasties'
import { blogOdoo } from './blog-odoo.mjs'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(RAIZ, 'dist')

// [2026-12-02] React y Vite en modo PRODUCCIÓN para los dos prerenders, antes
// de cargar nada: mezclar el React de desarrollo (el de la cabecera de la home)
// con el de producción en el mismo proceso rompe («dispatcher.getOwner»).
process.env.NODE_ENV = 'production'

const original = readFileSync(join(DIST, 'index.html'), 'utf8')
if (!original.includes('<div id="root"></div>')) {
  throw new Error('prerender: dist/index.html no trae <div id="root"></div> vacío (¿se corrió dos veces sin build?)')
}

// 1) La copia sin prerender, para el resto de rutas.
// [2026-12-18, Gerencia (Sr. Fernando), informe de Bing: «18 páginas sin
// título»] app.html no traía <title>: todo lo que sirve (el funnel de reserva,
// la cuenta, las de gracias, un artículo de Odoo publicado después del build)
// le llegaba sin título a un rastreador que no ejecuta JS. Lleva uno genérico
// marcado `data-ssr-head`: main.tsx lo retira al arrancar y <Meta> pone el de
// la página, igual que en las prerenderizadas. (genera-htaccess.mjs hace de
// esta copia el 404.html, con su propio título y noindex.)
const TITULO_APP = '<title data-ssr-head>Hispaniola Aquatic Adventures | Punta Cana</title>'
writeFileSync(join(DIST, 'app.html'), original.replace('</head>', () => `    ${TITULO_APP}\n  </head>`))

// 2) La cabecera de la home, en inglés y en español, con React en Node.
const vite = await createServer({
  root: RAIZ,
  mode: 'production',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false },
  logLevel: 'error',
})
// [2026-12-02, URLs /es/] Solo en inglés: index.html es ya solo la home
// inglesa (/). La española (/es/) es una ruta prerenderizada más (paso 5), en
// español desde el primer byte. Antes viajaba aquí una segunda cabecera en
// español (184 KB) para cambiarla en el navegador según el idioma guardado.
let en
try {
  const { pintaCabeceraHome } = await vite.ssrLoadModule('/src/prerender/home-estatica.tsx')
  en = await pintaCabeceraHome('en')
} finally {
  await vite.close()
}

// React 19 añade un `<link rel="preload" as="image">` por cada <img> que pinta
// (miniaturas del ticker, el catamarán del CTA…). Competirían con el poster,
// que es el LCP: fuera. El poster se anuncia aparte, con prioridad alta.
//
// Y en el HTML estático, las <img> que NO son la foto del hero van SIN `src`
// hasta que monte React (que pinta las suyas, con src, al sustituir este
// HTML). Son las 8 miniaturas del ticker —fotos completas de 22-38 KB cada
// una para pintarlas a ~50 px— y el catamarán del CTA, que solo asoma al
// pasar el ratón: ≈230 KB que bajaban ANTES que el LCP y que Lighthouse
// contaba como parte de él (+0,7 s de LCP simulado, medido el 02/12). En
// móvil el ticker está bajo el pliegue; en escritorio las miniaturas tardan
// un instante más en aparecer, sin mover nada (su caja tiene tamaño fijo).
const sinSrc = (html) =>
  html.replace(/<img([^>]*?) src="(?!\/fotos\/hero-fondo-v3-poster\.webp)([^"]+)"/g, '<img$1 data-src="$2"')
const limpia = (html) => sinSrc(html.replace(/<link rel="preload" as="image"[^>]*\/?>/g, ''))
en = limpia(en)

// [2026-12-21] El póster del banner es el del vídeo de fondo nuevo
// (hero-fondo-v3-poster.webp, ver src/lib/video-hero.ts). Las 4 menciones de
// este fichero van juntas: si una se queda en el nombre viejo, el LCP pierde
// su preload o se difiere.
const PRELOAD_POSTER =
  '<link rel="preload" as="image" href="/fotos/hero-fondo-v3-poster.webp" fetchpriority="high" />'

let html = original
  .replace('<div id="root"></div>', `<div id="root">${en}</div>`)
  .replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    ${PRELOAD_POSTER}`)

// 3) CSS crítico: beasties mira qué reglas usa el HTML de arriba, las mete en
// un <style> y deja la hoja completa cargando sin bloquear el pintado
// (`media="print"` → `all` al cargar). main.tsx espera a esa hoja antes de
// montar React, así el resto de la home nunca se pinta sin estilos.
const beasties = new Beasties({
  path: DIST,
  publicPath: '/',
  preload: 'media',
  noscriptFallback: true,
  pruneSource: false,
  reduceInlineStyles: false,
  inlineFonts: false,
  preloadFonts: false,
  compress: true,
  logLevel: 'warn',
})
html = await beasties.process(html)

// beasties tira TODOS los @font-face del CSS crítico. Sin ellos la cabecera
// pintaba con Arial y saltaba al llegar la hoja completa con Poppins (CLS
// 0,177 medido el 02/12). Se añaden todos: son unas pocas líneas, y cada
// woff2 solo se descarga si la página usa su peso y su unicode-range. Incluye
// la cara «Poppins Fallback» con las métricas de Poppins (ver index.css).
const hoja = html.match(/<link rel="stylesheet"[^>]*href="([^"]+\.css)"[^>]*media="print"/)
if (!hoja) throw new Error('prerender: beasties no dejó la hoja completa en diferido')
const cssCompleto = readFileSync(join(DIST, hoja[1].replace(/^\//, '')), 'utf8')
const fuentes = (cssCompleto.match(/@font-face\{[^}]*\}/g) || []).join('')
if (!fuentes) throw new Error('prerender: no se encontraron @font-face en la hoja')
html = html.replace('</style>', `${fuentes}</style>`)



// 4) EL JS DE REACT, JUSTO DESPUÉS DE PINTAR LA FOTO DEL HERO (solo en la home).
// Vite deja en el <head> el `<script type="module">` y ~20 `modulepreload`.
// Salen con prioridad alta, y Lighthouse (su simulador, «Lantern») cuenta
// como necesario para el LCP TODO lo que termina de bajar antes de que se
// pinte el LCP: con el JS en el <head>, React montaba antes de que se pintara
// la foto del hero y arrastraba las imágenes de toda la home (≈1,8 MB) — LCP
// simulado de 6,8 s con la foto ya en el HTML. Aquí se quitan del <head> y
// un script al final del <body> los inserta en cuanto el navegador apunta la
// foto del hero como LCP (PerformanceObserver). Red: si eso no llega en
// 2,5 s (pestaña abierta en segundo plano, navegador sin esa API, foto que
// no carga), se cargan igual. El visitante ya está viendo el hero entero.
// [2026-12-02] Lo mismo vale para las internas prerenderizadas (paso 5): con
// el JS en el <head>, React montaba la ficha antes del primer pintado y el
// Lighthouse móvil de /tours/coral-quest daba LCP 10,9 s (DCL observado 789 ms
// frente a 63 ms en la home). `soloPoster` = false: allí el LCP puede ser otra
// foto (la portada de un artículo), así que vale el primer LCP que se apunte.
function diferirJS(h, soloPoster) {
  const modulos = [...h.matchAll(/<link rel="modulepreload" crossorigin href="([^"]+)">/g)].map((m) => m[1])
  const entrada = h.match(/<script type="module" crossorigin src="([^"]+)"><\/script>/)
  if (!entrada || !modulos.length) throw new Error('prerender: no se encontraron el script de entrada o los modulepreload de Vite')
  const condicion = soloPoster ? 'e.url&&e.url.indexOf("/fotos/hero-fondo-v3-poster.webp")>-1' : 'true'
  const cargaJS =
    '<script>(function(){var hecho=false;function carga(){if(hecho)return;hecho=true;' +
    `${JSON.stringify(modulos)}.forEach(function(h){var l=document.createElement("link");l.rel="modulepreload";l.crossOrigin="";l.href=h;document.head.appendChild(l)});` +
    `var s=document.createElement("script");s.type="module";s.crossOrigin="";s.src=${JSON.stringify(entrada[1])};document.head.appendChild(s)}` +
    `try{new PerformanceObserver(function(l){l.getEntries().forEach(function(e){if(${condicion})setTimeout(carga,0)})}).observe({type:"largest-contentful-paint",buffered:true})}catch(e){carga()}` +
    'setTimeout(carga,2500)})()</script>'
  return h
    .replace(entrada[0], '')
    .replace(/<link rel="modulepreload" crossorigin href="[^"]+">\s*/g, '')
    .replace('</body>', () => `${cargaJS}</body>`)
}
html = diferirJS(html, true)

// ════════════════════════════════════════════════════════════════════════
// 5) [2026-12-02, Auditoría SEO de Miguel] TODAS LAS PÁGINAS, EN HTML.
//
// La auditoría (29/11) encontró que cada URL devolvía el mismo HTML vacío —sin
// título, descripción, canonical ni texto— y que al compartir cualquier página
// salía la tarjeta de la home. Google ejecuta el JS, pero muchos rastreadores
// (y los buscadores con IA) no. Aquí cada ruta indexable sale como su propio
// fichero (`dist/tours/coral-quest.html`, `dist/faq.html`…) con:
//   · la página ENTERA pintada por React en Node (src/prerender/
//     ruta-estatica.tsx), que el navegador hidrata (main.tsx);
//   · su <head>: título, descripción, canonical, robots, hreflang y las
//     etiquetas og:/twitter: de ESA página.
// El .htaccess (genera-htaccess.mjs) y Vercel (`cleanUrls` en vercel.json)
// sirven ese fichero para la URL limpia; lo que no exista da 404 de verdad.
//
// La home NO pasa por aquí: conserva su cabecera prerenderizada con CSS
// crítico (pasos 1-4, PageSpeed 96). Solo gana su <head> estático (abajo).
// ════════════════════════════════════════════════════════════════════════
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const jsonEnScript = (o) => JSON.stringify(o).replace(/</g, '\\u003c')

/** El <head> propio de una ruta. Lo marcado `data-ssr-head` lo retira main.tsx
 *  al arrancar (desde ahí lo pone <Meta>); og:/twitter:/hreflang se quedan. */
function cabeza(plantilla, meta, extra = '') {
  const imagen = meta.imagen || 'https://hispaniolaaquaticadventures.com/fotos/hero-catamaran-1-v2.webp'
  const pon = (h, attr, nombre, valor) =>
    h.replace(new RegExp(`(<meta\\s+${attr}="${nombre}"\\s+content=")[^"]*(")`), (_, a, b) => `${a}${esc(valor)}${b}`)
  let h = plantilla
  h = pon(h, 'property', 'og:title', meta.titulo)
  h = pon(h, 'property', 'og:description', meta.descripcion)
  h = pon(h, 'property', 'og:url', meta.url)
  h = pon(h, 'property', 'og:image', imagen)
  h = pon(h, 'name', 'twitter:title', meta.titulo)
  h = pon(h, 'name', 'twitter:description', meta.descripcion)
  h = pon(h, 'name', 'twitter:image', imagen)
  h = pon(h, 'property', 'og:locale', meta.idioma === 'es' ? 'es_ES' : 'en_US')
  const etiquetas = [
    `<title data-ssr-head>${esc(meta.titulo)}</title>`,
    `<meta name="description" content="${esc(meta.descripcion)}" data-ssr-head />`,
    `<link rel="canonical" href="${esc(meta.url)}" data-ssr-head />`,
    meta.indexable
      ? // [2026-12-02, URLs /es/] hreflang recíproco: cada versión anuncia las
        // dos (si existe la española) y x-default es la inglesa. Lo retira
        // main.tsx al arrancar y lo vuelve a poner <Meta>, igual que el canonical.
        [
          `<link rel="alternate" hreflang="en" href="${esc(meta.urlEn)}" data-ssr-head />`,
          meta.urlEs ? `<link rel="alternate" hreflang="es" href="${esc(meta.urlEs)}" data-ssr-head />` : '',
          `<link rel="alternate" hreflang="x-default" href="${esc(meta.urlEn)}" data-ssr-head />`,
        ].join('')
      : '<meta name="robots" content="noindex, nofollow" data-ssr-head />',
    // og:locale (el estático de la plantilla se sustituye arriba) y el otro
    // idioma como alternativo.
    meta.urlEs ? `<meta property="og:locale:alternate" content="${meta.idioma === 'es' ? 'en_US' : 'es_ES'}" />` : '',
    meta.imagenAlt ? `<meta property="og:image:alt" content="${esc(meta.imagenAlt)}" />` : '',
    extra,
  ].filter(Boolean)
  // El <html lang> de la plantilla es el inglés: en /es/… pasa a español.
  if (meta.idioma === 'es') h = h.replace('<html lang="en">', '<html lang="es">')
  return h.replace('</head>', () => `    ${etiquetas.join('\n    ')}\n  </head>`)
}

/** React 19 eleva <title>/<meta>/<link> al principio del HTML que pinta. Se
 *  quitan del cuerpo (van al <head>, arriba) junto con sus `preload` de
 *  imagen, que competirían con la foto principal. */
function sinElevados(cuerpo) {
  let h = cuerpo
  for (;;) {
    const m = h.match(/^(<link [^>]*\/>|<meta [^>]*\/>|<title>[\s\S]*?<\/title>)/)
    if (!m) return h
    h = h.slice(m[0].length)
  }
}

const ODOO = await blogOdoo({ conCuerpo: true })
const sitemap = readFileSync(join(DIST, 'sitemap.xml'), 'utf8')
const rutasSitemap = [...sitemap.matchAll(/<loc>https:\/\/hispaniolaaquaticadventures\.com([^<]*)<\/loc>/g)].map((m) => m[1])

// EN MODO PRODUCCIÓN (NODE_ENV se fija arriba del todo): con el modo de
// desarrollo, `import.meta.env.DEV` vale true y el HTML traía el panel «Dev»
// (App.tsx) y las demás piezas de src/dev/, que el build real no tiene.
const vite2 = await createServer({
  root: RAIZ,
  mode: 'production',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false },
  logLevel: 'error',
})
let hechas = 0
try {
  const { pintaRuta } = await vite2.ssrLoadModule('/src/prerender/ruta-estatica.tsx')
  const { ARTICULOS } = await vite2.ssrLoadModule('/src/data/blog.ts')
  const { LEGAL } = await vite2.ssrLoadModule('/src/data/legal.ts')
  const rutas = new Set([
    ...rutasSitemap.filter((r) => r !== '/'),
    // Fuera del sitemap pero enlazadas desde la web: van con su noindex.
    ...ARTICULOS.map((a) => `/blog/${a.slug}`),
    ...Object.values(LEGAL).map((d) => `/legal/${d.slug}`),
    // [2026-12-18, Gerencia, informe de Bing] El registro de agentes salió del
    // sitemap (va noindex), pero sigue enlazado en el menú: HTML propio con su
    // noindex, en los dos idiomas, en vez de caer en el 404.
    '/travel-agents',
    '/es/travel-agents',
    // [2026-12-02, URLs /es/] La versión española de cada página que la tiene:
    // las que pone el sitemap (incluida la home, /es/) menos los artículos del
    // blog, que solo existen en inglés.
    ...rutasSitemap.filter((r) => r.startsWith('/es')),
  ])
  globalThis.__HAA_BLOG__ = ODOO
  // [2026-12-02, URLs /es/] `data-ssr` lleva el idioma en que se pintó:
  // main.tsx hidrata si coincide con el de la URL (siempre, salvo error).
  const plantilla = original.replace('<div id="root"></div>', '<div id="root" data-ssr="@@IDIOMA@@">@@RAIZ@@</div>')
  for (const ruta of rutas) {
    const { html: cuerpo, meta } = await pintaRuta(ruta)
    if (!meta) throw new Error(`prerender: ${ruta} no pintó <Meta> (¿la ruta redirige?)`)
    // Los datos de Odoo con los que se pintó, para que el navegador hidrate
    // con lo mismo (lib/blog-remoto.ts). Solo donde se usan.
    const slug = ruta.startsWith('/blog/') ? ruta.slice(6) : null
    const semilla =
      ruta === '/blog' || ruta === '/es/blog' ? { lista: ODOO.lista } : slug && ODOO.posts[slug] ? { posts: { [slug]: ODOO.posts[slug] } } : null
    // Los VÍDEOS no bajan con el HTML: su `src` va como `data-ssr-src` y
    // main.tsx lo devuelve al hidratar (el mismo momento en que bajaban antes
    // del prerender). Con el src puesto, el hero.mp4 (2,5 MB) y los reels de
    // la ficha competían con la foto del hero: LCP de 6,6 s a 11 s en el
    // Lighthouse móvil de /tours/coral-quest (02/12).
    // [2026-12-02] Y sus `poster` igual (`data-ssr-poster`): los reels y
    // carteles de más abajo bajaban ~0,5 MB de JPG antes del primer pintado
    // (Lighthouse móvil de /events/party-boat). El hero ya no usa `poster`
    // (es una <img>, ver internas/hero-interna.tsx), así que no le afecta.
    const cuerpoSinVideo = sinElevados(cuerpo)
      .replace(/<(video|source)([^>]*?) src="/g, '<$1$2 data-ssr-src="')
      .replace(/<video([^>]*?) poster="/g, '<video$1 data-ssr-poster="')
    let pagina = cabeza(plantilla, meta)
      .replace('@@IDIOMA@@', meta.idioma)
      .replace('@@RAIZ@@', () => cuerpoSinVideo)
    // Como la home (paso 3): el CSS que usa la página, en línea, y la hoja
    // completa sin bloquear el pintado (main.tsx la espera antes de hidratar).
    // Sin esto el HTML llegaba entero pero no se pintaba nada hasta bajar los
    // ~45 KB de CSS (FCP 4 s en el Lighthouse móvil de la ficha, 02/12).
    pagina = (await beasties.process(pagina)).replace('</style>', () => `${fuentes}</style>`)
    // La foto del hero de las internas (el póster del vídeo) es el LCP:
    // se anuncia con prioridad alta, igual que en la home.
    // [2026-12-02] Desde hoy el póster de hero-interna.tsx es una <img>, no el
    // `poster` del <video>: se reconocen las dos formas.
    if (/(poster|src)="\/fotos\/hero-fondo-v3-poster\.webp"/.test(pagina)) {
      pagina = pagina.replace('<meta charset="UTF-8" />', () => `<meta charset="UTF-8" />\n    ${PRELOAD_POSTER}`)
    }
    // El JS de React, después del primer pintado (ver diferirJS, paso 4).
    pagina = diferirJS(pagina, false)
    if (semilla) {
      pagina = pagina.replace(
        '<div id="root" data-ssr=',
        () => `<script>window.__HAA_BLOG__=${jsonEnScript(semilla)}</script><div id="root" data-ssr=`,
      )
    }
    // '/es/' (la home española) → dist/es/index.html: Apache y Vercel la
    // sirven como índice de la carpeta. El resto, /ruta → dist/ruta.html.
    const fichero = ruta.endsWith('/') ? join(DIST, ruta, 'index.html') : join(DIST, `${ruta}.html`)
    mkdirSync(dirname(fichero), { recursive: true })
    writeFileSync(fichero, pagina)
    hechas++
  }
  // La home: su cabecera ya está (pasos 1-4); aquí gana el <head> estático y
  // sus datos estructurados (TravelAgency…), que antes solo existían tras JS.
  const { html: home, meta: metaHome } = await pintaRuta('/')
  const jsonLd = [...home.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((m) => `<script type="application/ld+json" data-ssr-head>${m[1]}</script>`)
    .join('')
  html = cabeza(html, metaHome, jsonLd)
} finally {
  await vite2.close()
}

writeFileSync(join(DIST, 'index.html'), html)

const kb = (s) => (Buffer.byteLength(s) / 1024).toFixed(0)
const critico = (html.match(/<style>[\s\S]*?<\/style>/) || [''])[0]
console.log(`prerender: ${hechas} rutas en HTML · index.html ${kb(html)} KB (cabecera ${kb(en)} KB, CSS crítico ${kb(critico)} KB) · app.html para el resto de rutas`)
