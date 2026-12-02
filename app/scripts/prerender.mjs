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
 *  EL ESPAÑOL: index.html es el mismo para todos, y el idioma se decide en el
 *  navegador (script del <head>). La cabecera en español va como texto en un
 *  `<script type="text/plain">` (inerte: no baja imágenes, no duplica ids, ni
 *  siquiera se construye como DOM) y un script en
 *  línea, justo detrás de `#root`, la cambia ANTES del primer pintado si el
 *  visitante entra en español. Así nadie ve un destello del otro idioma.
 *
 *  Corre en `postbuild`, antes de genera-htaccess.mjs (que copia app.html
 *  como 404.html).
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { createServer } from 'vite'
import Beasties from 'beasties'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(RAIZ, 'dist')

const original = readFileSync(join(DIST, 'index.html'), 'utf8')
if (!original.includes('<div id="root"></div>')) {
  throw new Error('prerender: dist/index.html no trae <div id="root"></div> vacío (¿se corrió dos veces sin build?)')
}

// 1) La copia sin prerender, para el resto de rutas.
writeFileSync(join(DIST, 'app.html'), original)

// 2) La cabecera de la home, en inglés y en español, con React en Node.
const vite = await createServer({
  root: RAIZ,
  appType: 'custom',
  server: { middlewareMode: true, hmr: false },
  logLevel: 'error',
})
let en, es
try {
  const { pintaCabeceraHome } = await vite.ssrLoadModule('/src/prerender/home-estatica.tsx')
  en = await pintaCabeceraHome('en')
  es = await pintaCabeceraHome('es')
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
  html.replace(/<img([^>]*?) src="(?!\/fotos\/hero-video-poster\.webp)([^"]+)"/g, '<img$1 data-src="$2"')
const limpia = (html) => sinSrc(html.replace(/<link rel="preload" as="image"[^>]*\/?>/g, ''))
en = limpia(en)
es = limpia(es)

const PRELOAD_POSTER =
  '<link rel="preload" as="image" href="/fotos/hero-video-poster.webp" fetchpriority="high" />'

let html = original
  .replace('<div id="root"></div>', `<div id="root">${en}</div>`)
  .replace(
    '</body>',
    // El script corre al parsearse, antes del primer pintado: si el <html>
    // ya está en español (lo pone el script del <head>), cambia la cabecera.
    `<template id="cabecera-es">${es}</template>` +
      '<script>(function(){if(document.documentElement.lang!=="es")return;var t=document.getElementById("cabecera-es"),r=document.getElementById("root");if(t&&r){r.innerHTML="";r.appendChild(t.content.cloneNode(true))}})()</script>' +
      '</body>',
  )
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

// La cabecera en español viaja como TEXTO (`<script type="text/plain">`), no
// como `<template>`: el contenido de un <template> se parsea y se construye
// como DOM aunque no se vea, y son ~180 KB (el logo en SVG va dentro) que
// el móvil de quien entra en inglés construiría para nada. Como texto, solo
// se parsea si hace falta. Se cambia DESPUÉS de beasties para que el CSS
// crítico cubra también las clases del español.
if (es.includes('</script')) throw new Error('prerender: la cabecera ES contiene </script>')
html = html
  .replace('<template id="cabecera-es">', '<script type="text/plain" id="cabecera-es">')
  .replace('</template><script>(function(){', '</script><script>(function(){')
  .replace(
    'r.innerHTML="";r.appendChild(t.content.cloneNode(true))',
    'r.innerHTML=t.textContent',
  )
if (!html.includes('r.innerHTML=t.textContent')) throw new Error('prerender: no se pudo pasar la cabecera ES a texto')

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
const modulos = [...html.matchAll(/<link rel="modulepreload" crossorigin href="([^"]+)">/g)].map((m) => m[1])
const entrada = html.match(/<script type="module" crossorigin src="([^"]+)"><\/script>/)
if (!entrada || !modulos.length) throw new Error('prerender: no se encontraron el script de entrada o los modulepreload de Vite')
html = html.replace(entrada[0], '').replace(/<link rel="modulepreload" crossorigin href="[^"]+">\s*/g, '')
const cargaJS =
  '<script>(function(){var hecho=false;function carga(){if(hecho)return;hecho=true;' +
  `${JSON.stringify(modulos)}.forEach(function(h){var l=document.createElement("link");l.rel="modulepreload";l.crossOrigin="";l.href=h;document.head.appendChild(l)});` +
  `var s=document.createElement("script");s.type="module";s.crossOrigin="";s.src=${JSON.stringify(entrada[1])};document.head.appendChild(s)}` +
  'try{new PerformanceObserver(function(l){l.getEntries().forEach(function(e){if(e.url&&e.url.indexOf("/fotos/hero-video-poster.webp")>-1)setTimeout(carga,0)})}).observe({type:"largest-contentful-paint",buffered:true})}catch(e){carga()}' +
  'setTimeout(carga,2500)})()</script>'
html = html.replace('</body>', `${cargaJS}</body>`)

writeFileSync(join(DIST, 'index.html'), html)

const kb = (s) => (Buffer.byteLength(s) / 1024).toFixed(0)
const critico = (html.match(/<style>[\s\S]*?<\/style>/) || [''])[0]
console.log(`prerender: index.html ${kb(html)} KB (cabecera EN ${kb(en)} KB + ES ${kb(es)} KB, CSS crítico ${kb(critico)} KB) · app.html para el resto de rutas`)
