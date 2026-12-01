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
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..')
const vercel = JSON.parse(readFileSync(join(raiz, 'vercel.json'), 'utf8'))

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
  '# --- SPA: toda ruta que no sea un fichero real la pinta React ---',
  'RewriteCond %{REQUEST_FILENAME} !-f',
  'RewriteCond %{REQUEST_FILENAME} !-d',
  'RewriteRule "^" "/index.html" [L]',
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
  '<FilesMatch "^index\\.html$">',
  '  <IfModule mod_headers.c>',
  '    Header set Cache-Control "no-cache, must-revalidate"',
  '  </IfModule>',
  '</FilesMatch>',
  '',
  'ErrorDocument 404 /index.html',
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
copyFileSync(join(raiz, 'dist', 'index.html'), join(raiz, 'dist', '404.html'))

console.log(
  `.htaccess + 404.html generados: ${vercel.redirects.length} redirecciones + ${fotos.length} fotos renombradas + SPA + cache`,
)
