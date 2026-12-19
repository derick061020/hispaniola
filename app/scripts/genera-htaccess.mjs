/** Genera `dist/.htaccess` (a partir de `vercel.json`) y `dist/404.html`. Se
 *  ejecuta solo, como `postbuild`, en cada `npm run build`.
 *
 *  [2026-08-18] Existe porque el sitio se sirve en DOS sitios: Vercel, que lee
 *  `vercel.json`, y un hosting compartido (hispaniola.botizate.com), que no lo
 *  lee y necesita un `.htaccess`. La primera version se escribio a mano y el
 *  siguiente `npm run build` la borro: `/my-booking` —el enlace de todos los
 *  correos de Odoo— volvio a dar 404 sin que nadie lo tocara. Generarlo aqui
 *  es lo que garantiza que las dos configuraciones no se separen nunca: si se
 *  añade un redirect en `vercel.json`, aparece solo en el `.htaccess`.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..')
const vercel = JSON.parse(readFileSync(join(raiz, 'vercel.json'), 'utf8'))

// [2026-12-02, Auditoría SEO] Las rutas que se pintan SOLO en el navegador
// (sin HTML prerenderizado). Regex de Apache, sin la barra inicial. El resto
// de rutas sin fichero dan 404. Si se añade una ruta así en App.tsx, va aquí
// y en los `rewrites` de vercel.json.
const RUTAS_SPA = [
  'book/.+',
  'my-booking',
  'group-pay/[^/]+',  // [2026-12-10] pago por grupos
  'account',
  'events/[^/]+/thank-you',
  'fundaciones',
  'blog/[^/]+',
  'legal/[^/]+',
]

const lineas = [
  '# GENERADO por scripts/genera-htaccess.mjs a partir de vercel.json.',
  '# No editar a mano: el siguiente `npm run build` lo sobrescribe.',
  '',
  'Options -MultiViews',
  'RewriteEngine On',
  '',
  // [2026-10-16, pedido de Marketing: «me afecta las campañas»] www → sin www,
  // 301, con la ruta y los parámetros (utm_*, gclid…). Va PRIMERO para que
  // las redirecciones de abajo no salten antes y hagan dos saltos. Sin «?» en
  // el destino, Apache añade la query original tal cual. Solo este host: la
  // misma .htaccess sirve QA (hispaniola.botizate.com), que no se toca.
  '# --- www -> dominio sin www (301, conserva ruta y query) ---',
  'RewriteCond %{HTTP_HOST} ^www\\.hispaniolaaquaticadventures\\.com$ [NC]',
  'RewriteRule ^ https://hispaniolaaquaticadventures.com%{REQUEST_URI} [R=301,L]',
  '',
  `# --- ${vercel.redirects.length} redirecciones de las URLs viejas en espanol ---`,
]

for (const r of vercel.redirects) {
  // El punto se escapa: sin esto, `/index.php` seria una regex donde el punto
  // vale por cualquier caracter. Da igual en la practica, pero una regla de
  // redireccion que dice algo distinto de lo que parece es una trampa futura.
  const origen = r.source.replace(/^\//, '').replace(/\./g, '\\.')
  const codigo = r.permanent === false ? 302 : 301
  // QSD (Query String Discard) tira la query de origen. Hace falta para las
  // URLs del sitio viejo: eran `/index.php?lang=en&hotel_id=100&tour=...` —
  // miles de combinaciones de hotel y palabra clave sobre seis paginas reales—
  // y arrastrar esos parametros a la web nueva no sirve de nada: no los lee
  // nadie y ensucian la analitica. La ruta limpia es la que hereda el SEO.
  const flags = r.source.includes('.php') ? `R=${codigo},L,QSD` : `R=${codigo},L`
  // [2026-12-18, Gerencia (Sr. Fernando), informe de Bing: «casi todo viene de
  // las URLs con parámetros (hotel_id, tour, lang…)»] La web vieja servía el
  // español con `?lang=es` en la MISMA URL. Hasta hoy esas URLs acababan en la
  // página inglesa; ahora la que traía `lang=es` va a su versión /es/, que es
  // la que hereda lo que Bing tenía indexado en español. El resto de
  // parámetros se sigue tirando (QSD). Solo .htaccess: Vercel no sirve el sitio.
  if (r.source.includes('.php') && r.destination.startsWith('/')) {
    const destinoEs = r.destination === '/' ? '/es/' : `/es${r.destination}`
    lineas.push('RewriteCond %{QUERY_STRING} (^|&)lang=es(&|$) [NC]')
    lineas.push(`RewriteRule "^${origen}/?$" "${destinoEs}" [${flags}]`)
  }
  lineas.push(`RewriteRule "^${origen}/?$" "${r.destination}" [${flags}]`)
}

// [2026-11-27, Guía SEO de fotografías del Sr. Fernando] Las fotos de las
// fichas y los eventos pasaron a nombres descriptivos. La guía pide «evitar
// cambiar URLs existentes sin gestionar redirecciones»: cada ruta vieja (la
// que Google ya tiene indexada, o la que haya en un correo o en Odoo) va con
// 301 a la nueva. La lista la escribe quien renombra, en fotos-renombradas.json.
const fotos = JSON.parse(readFileSync(join(raiz, 'scripts', 'fotos-renombradas.json'), 'utf8'))
lineas.push('', `# --- ${fotos.length} fotos renombradas (Guia SEO de fotografias, 27/11) ---`)
for (const r of fotos) {
  const origen = r.source.replace(/^\//, '').replace(/\./g, '\\.')
  lineas.push(`RewriteRule "^${origen}$" "${r.destination}" [R=301,L]`)
}

lineas.push(
  '',
  // [2026-12-02, Samuel: «Agentic Browsing» 100 en Lighthouse 13] Los
  // ficheros que leen agentes y rastreadores NO pasan por la regla SPA. Antes,
  // `/.well-known/ai-catalog.json` (y cualquier otra ruta de /.well-known que
  // no existiera) devolvía la web entera con 200 text/html, y Lighthouse lo da
  // por un catálogo roto («Malformed JSON»). Si el fichero existe se sirve tal
  // cual (p. ej. el de Apple Pay de /.well-known); si no, 404 de verdad.
  '# --- Ficheros para agentes y rastreadores: reales o 404, nunca la SPA ---',
  'RewriteCond %{REQUEST_FILENAME} !-f',
  'RewriteRule "^(\\.well-known/|robots\\.txt$|sitemap\\.xml$|llms\\.txt$)" - [R=404,L]',
  '',
  // [2026-12-02, Auditoría SEO de Miguel: «cualquier URL inexistente responde
  // 200 y el navegador la lleva a la home. No hay 404 real» y «todas las URL
  // devuelven el mismo HTML vacío»] Desde hoy cada página indexable tiene su
  // propio HTML prerenderizado (scripts/prerender.mjs): /tours/coral-quest
  // sirve dist/tours/coral-quest.html. Con barra final, el mismo fichero (el
  // canonical dice cuál es la buena).
  '# --- Paginas prerenderizadas: /ruta -> /ruta.html (sin redireccion) ---',
  // [2026-12-02, URLs /es/] La home española es dist/es/index.html: /es y /es/
  // la sirven sin redirección (el canonical dice /es/).
  'RewriteRule "^es/?$" "/es/index.html" [L]',
  // [2026-12-19, Samuel: «arreglar el 500 de /es/blog/<slug>»] La condición
  // mira el fichero EXACTO de la URL (%{DOCUMENT_ROOT}/$1.html), no
  // %{REQUEST_FILENAME}.html. Con una carpeta que no existe, LiteSpeed deja
  // REQUEST_FILENAME en el último trozo que sí existe y el resto va a
  // PATH_INFO: /es/blog/<slug> daba REQUEST_FILENAME=.../es/blog, «es/blog.html
  // existe» salía verdadero, reescribía a /es/blog/<slug>.html y vuelta a
  // empezar hasta el 500. Lo mismo con /fleet/ (500) y /tours/ (404, iba a
  // /tours/.html). Probado en el servidor real con una carpeta de prueba: allí
  // DOCUMENT_ROOT es public_html.
  'RewriteCond %{REQUEST_FILENAME} !-f',
  'RewriteCond %{DOCUMENT_ROOT}/$1.html -f',
  'RewriteRule "^(.+)$" "/$1.html" [L]',
  'RewriteCond %{REQUEST_URI} "^/(.+)/$"',
  'RewriteCond %{DOCUMENT_ROOT}/%1.html -f',
  'RewriteRule "^" "/%1.html" [L]',
  '',
  // Lo que NO se prerenderiza porque depende de quien lo abre (el funnel de
  // reserva, la zona del cliente, las de gracias) o porque llega de Odoo
  // después del build (artículos nuevos del blog): la SPA de siempre, con 200.
  // [2026-12-02] La SPA sale de app.html, no de index.html: index.html es ya
  // solo la home, con su cabecera prerenderizada.
  '# --- SPA: solo las rutas que pinta React en el navegador (app.html) ---',
  'RewriteCond %{REQUEST_FILENAME} !-f',
  // [2026-12-02, URLs /es/] Las mismas, también bajo /es/.
  `RewriteRule "^(es/)?(${RUTAS_SPA.join('|')})/?$" "/app.html" [L]`,
  '',
  // Todo lo demás que no sea un fichero real: 404 de verdad (ErrorDocument,
  // abajo). El cuerpo es la SPA, que sigue mandando a la persona a la home
  // (decisión de Samuel del 2026-09-14), pero el rastreador ya recibe un 404.
  '# --- Cabeceras de seguridad ---',
  '# [2026-12-02, Auditoria SEO] HSTS: el navegador no vuelve a intentar http.',
  '# Sin includeSubDomains ni preload: no se sabe que subdominios hay.',
  '<IfModule mod_headers.c>',
  '  Header always set Strict-Transport-Security "max-age=31536000"',
  '</IfModule>',
  '',
  // [2026-12-18, Gerencia (Sr. Fernando), informe de Bing Webmaster Tools:
  // «poner noindex en Voucher, webres.php, el registro de agentes, la 404 y el
  // PDF de la guía de reservas»] Lo que no es HTML (un PDF) o no llega a
  // pintarse (una redirección, un 404) no puede llevar <meta name="robots">:
  // se dice con la cabecera X-Robots-Tag, que Bing y Google leen igual.
  //  · Todos los PDF: son material de apoyo (guías, presentaciones de los
  //    correos), no páginas que deban competir en el buscador.
  //  · Las URLs viejas del motor de reservas y del voucher (webres.php,
  //    excursion-booking.php, voucher*), y el registro de agentes viejo
  //    (travel-agent-registration.php): ya redirigen o dan 404; la cabecera
  //    es el segundo cinturón para que Bing las suelte.
  //  · Las pantallas que solo pinta el navegador (funnel, cuenta, gracias,
  //    pago por grupos) y las /es/ que no tienen versión propia (artículos del
  //    blog y legales en /es/): sin esto, a un rastreador sin JS le llegaba
  //    app.html, igual en todas. NO entran los /blog/<slug> ingleses: un
  //    artículo publicado en Odoo después del build se sirve con app.html y
  //    tiene que poder indexarse.
  // El registro de agentes nuevo (/travel-agents) y la 404 llevan además su
  // <meta name="robots" content="noindex"> en el propio HTML.
  '# --- noindex por cabecera (informe de Bing, 18/12) ---',
  '<IfModule mod_headers.c>',
  '  <FilesMatch "\\.pdf$">',
  '    Header set X-Robots-Tag "noindex, nofollow"',
  '  </FilesMatch>',
  '</IfModule>',
  '<IfModule mod_setenvif.c>',
  '  SetEnvIfNoCase Request_URI "^/(es/)?(voucher|webres\\.php|excursion-booking\\.php|travel-agent-registration\\.php)" HAA_NOINDEX=1',
  '  SetEnvIfNoCase Request_URI "^/(es/)?(book/|my-booking|account|group-pay/|fundaciones|events/[^/]+/thank-you)" HAA_NOINDEX=1',
  '  SetEnvIfNoCase Request_URI "^/es/(blog/[^/]+|legal/)" HAA_NOINDEX=1',
  '</IfModule>',
  '<IfModule mod_headers.c>',
  '  Header always set X-Robots-Tag "noindex, nofollow" env=HAA_NOINDEX',
  '</IfModule>',
  '',
  '# --- Cache ---',
  '# Los ficheros de /assets llevan hash en el nombre: cachearlos un ano es',
  '# seguro, y es lo que hace Vercel. index.html NUNCA se cachea, o el',
  '# navegador seguiria pidiendo el JS viejo despues de cada despliegue.',
  '<IfModule mod_expires.c>',
  '  ExpiresActive On',
  '  <FilesMatch "\\.(js|css|woff2?|jpg|jpeg|png|webp|svg|mp4)$">',
  '    ExpiresDefault "access plus 1 year"',
  '  </FilesMatch>',
  '</IfModule>',
  '# [2026-12-01] /assets lleva ademas su PROPIO .htaccess (1 ano + immutable,',
  '# lo escribe este mismo script): ver el comentario de abajo del todo.',
  // [2026-12-02] Todos los .html: desde el prerender cada ruta tiene el suyo.
  '<FilesMatch "\\.html$">',
  '  <IfModule mod_headers.c>',
  '    Header set Cache-Control "no-cache, must-revalidate"',
  '  </IfModule>',
  '</FilesMatch>',
  '',
  // [2026-12-18, informe de Bing] La 404 tiene su propio HTML (abajo): con
  // título y noindex, en vez de app.html sin título.
  'ErrorDocument 404 /404.html',
  '',
)

writeFileSync(join(raiz, 'dist', '.htaccess'), lineas.join('\n'))

// [2026-12-01, auditoria de rendimiento pedida por Samuel] CACHE DE UN ANO EN
// /assets, DE VERDAD. Medido en produccion: el CDN de Hostinger servia el JS y
// el CSS con `max-age=604800` (7 dias), no el ano que pide el ExpiresDefault de
// arriba. Aqui se manda la cabecera explicita con mod_headers y `immutable`
// (el navegador ni pregunta al volver: si el contenido cambia, cambia el hash y
// por tanto la URL).
// Va en un .htaccess PROPIO de /assets y no con un <If> en el de la raiz:
// Hostinger corre LiteSpeed, que no entiende todas las directivas de Apache
// 2.4, y un .htaccess por carpeta funciona en los dos.
// Solo los ficheros CON HASH de Vite (nombre-XXXXXXXX.ext): en public/assets
// viven tambien PDFs e imagenes de los correos con nombre fijo, que se pueden
// reemplazar con el mismo nombre y no deben quedarse un ano en cache.
writeFileSync(
  join(raiz, 'dist', 'assets', '.htaccess'),
  [
    '# Generado por scripts/genera-htaccess.mjs — no editar a mano.',
    '<IfModule mod_headers.c>',
    '  <FilesMatch "-[A-Za-z0-9_-]{8}\\.(js|css|woff2?)$">',
    '    Header set Cache-Control "public, max-age=31536000, immutable"',
    '  </FilesMatch>',
    '</IfModule>',
    '',
  ].join('\n'),
)

// [2026-08-19] 404.html sale de aqui por la MISMA razon que el .htaccess: es
// un fichero que solo existe en el hosting compartido, no lo genera Vite, y
// vivia en la rama `build` copiado a mano. Un `rsync --delete` lo borraba y el
// 404 del host se quedaba sin pagina — que es exactamente el susto que ya dio
// el .htaccess. Es una copia literal del index (la SPA resuelve la ruta en el
// navegador), asi que tiene que regenerarse en CADA build o serviria el JS
// viejo a quien caiga en una URL inexistente.
// [2026-12-02] Copia de app.html (el HTML de la SPA sin prerender), no de
// index.html, que ahora es solo la home.
// [2026-12-18, Gerencia (Sr. Fernando), informe de Bing: «noindex en la 404»
// y «18 páginas sin título»] Ya no es una copia literal: lleva SU título y
// `noindex` (marcados `data-ssr-head`: main.tsx los retira al arrancar y la
// SPA pinta NoEncontrado, que pone los mismos con <Meta>). Es el ErrorDocument
// del .htaccess, así que cualquier URL inexistente le llega a Bing con 404,
// título propio y noindex.
const app = readFileSync(join(raiz, 'dist', 'app.html'), 'utf8')
const cabeza404 = [
  '<title data-ssr-head>Page not found | Hispaniola Aquatic Adventures</title>',
  '<meta name="robots" content="noindex, nofollow" data-ssr-head />',
].join('\n    ')
const conTitulo = app.replace(/<title data-ssr-head>[^<]*<\/title>\s*/, '')
if (conTitulo === app) throw new Error('genera-htaccess: app.html no trae el <title data-ssr-head> del prerender')
writeFileSync(join(raiz, 'dist', '404.html'), conTitulo.replace('</head>', () => `    ${cabeza404}\n  </head>`))

// [2026-12-02] En /.well-known, un 404 de texto plano y no la web: lo que
// llega aquí es un agente buscando un fichero, no una persona.
mkdirSync(join(raiz, 'dist', '.well-known'), { recursive: true })
writeFileSync(
  join(raiz, 'dist', '.well-known', '.htaccess'),
  ['# Generado por scripts/genera-htaccess.mjs — no editar a mano.', 'ErrorDocument 404 "Not Found"', ''].join('\n'),
)

console.log(
  `.htaccess + 404.html generados: ${vercel.redirects.length} redirecciones + ${fotos.length} fotos renombradas + SPA + cache`,
)
