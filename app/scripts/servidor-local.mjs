/** Servidor local de `dist/` que se porta como el hosting (el .htaccess que
 *  escribe genera-htaccess.mjs), para probar el build antes de subirlo:
 *
 *    node scripts/servidor-local.mjs [puerto]      (por defecto 4816)
 *
 *  [2026-12-02, Auditoría SEO de Miguel] `vite preview` y `python -m
 *  http.server` no sirven para comprobar el prerender: ninguno traduce
 *  /tours/coral-quest a dist/tours/coral-quest.html ni da los 404 reales.
 *  Este sí, con las mismas reglas y en el mismo orden:
 *    1. redirecciones 301 de vercel.json (rutas viejas en español y .php);
 *    2. fichero real → se sirve tal cual;
 *    3. /ruta o /ruta/ con dist/ruta.html → ese HTML (prerender);
 *    4. rutas que pinta solo el navegador (funnel, cuenta, blog nuevo…) → app.html;
 *    5. lo demás → 404 con el cuerpo de 404.html.
 *  Comprime con brotli como el hosting (Lighthouse mide mal sin compresión).
 *  Solo para pruebas en local: no es la config de producción. */
import { createServer } from 'node:http'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { brotliCompressSync, constants } from 'node:zlib'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const RAIZ = join(fileURLToPath(new URL('.', import.meta.url)), '..')
const DIST = join(RAIZ, 'dist')
const PUERTO = Number(process.argv[2] || 4816)
const { redirects } = JSON.parse(readFileSync(join(RAIZ, 'vercel.json'), 'utf8'))

// Misma lista que RUTAS_SPA en genera-htaccess.mjs.
// [2026-12-02, URLs /es/] Y las mismas bajo /es/.
const SPA = /^\/(es\/)?(book\/.+|my-booking|group-pay\/[^/]+|account|events\/[^/]+\/thank-you|fundaciones|blog\/[^/]+|legal\/[^/]+)\/?$/

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.pdf': 'application/pdf',
  '.webmanifest': 'application/manifest+json',
}
const COMPRIMIBLE = new Set(['.html', '.js', '.css', '.json', '.xml', '.txt', '.svg', '.webmanifest'])
const cache = new Map()

function patron(source) {
  // `:slug` de vercel.json → un segmento.
  return new RegExp(`^${source.replace(/\./g, '\\.').replace(/:([a-z]+)/g, '(?<$1>[^/]+)')}/?$`)
}
const REDIRECCIONES = redirects.map((r) => ({ re: patron(r.source), destino: r.destination }))

function esFichero(p) {
  try {
    return statSync(p).isFile()
  } catch {
    return false
  }
}

function envia(req, res, fichero, estado = 200) {
  const ext = extname(fichero).toLowerCase()
  const cabeceras = {
    'Content-Type': TIPOS[ext] || 'application/octet-stream',
    'Cache-Control': ext === '.html' ? 'no-cache, must-revalidate' : /-[A-Za-z0-9_-]{8}\.(js|css|woff2?)$/.test(fichero) ? 'public, max-age=31536000, immutable' : 'public, max-age=86400',
    'Strict-Transport-Security': 'max-age=31536000',
  }
  let cuerpo = readFileSync(fichero)
  if (COMPRIMIBLE.has(ext) && /\bbr\b/.test(req.headers['accept-encoding'] || '')) {
    const clave = `${fichero}:${statSync(fichero).mtimeMs}`
    if (!cache.has(clave)) cache.set(clave, brotliCompressSync(cuerpo, { params: { [constants.BROTLI_PARAM_QUALITY]: 9 } }))
    cuerpo = cache.get(clave)
    cabeceras['Content-Encoding'] = 'br'
    cabeceras.Vary = 'Accept-Encoding'
  }
  cabeceras['Content-Length'] = cuerpo.length
  res.writeHead(estado, cabeceras)
  res.end(req.method === 'HEAD' ? undefined : cuerpo)
}

createServer((req, res) => {
  const url = new URL(req.url, 'http://local')
  const ruta = decodeURIComponent(url.pathname)
  for (const r of REDIRECCIONES) {
    const m = ruta.match(r.re)
    if (m) {
      const destino = r.destino.replace(/:([a-z]+)/g, (_, n) => m.groups?.[n] ?? '')
      res.writeHead(301, { Location: destino + (ruta.endsWith('.php') ? '' : url.search) })
      return res.end()
    }
  }
  const segura = normalize(ruta).replace(/^([/\\])+/, '')
  const fisico = join(DIST, segura)
  if (!fisico.startsWith(DIST)) return envia(req, res, join(DIST, '404.html'), 404)
  // `?sin-prerender`: la misma ruta como SPA pura (app.html), para comparar
  // con y sin prerender en Lighthouse. Solo existe en este servidor de pruebas.
  if (url.searchParams.has('sin-prerender')) return envia(req, res, join(DIST, 'app.html'))
  if (ruta === '/') return envia(req, res, join(DIST, 'index.html'))
  // [2026-12-02, URLs /es/] La home española, índice de su carpeta.
  if (ruta === '/es' || ruta === '/es/') return envia(req, res, join(DIST, 'es', 'index.html'))
  if (esFichero(fisico)) return envia(req, res, fisico)
  const limpia = ruta.replace(/\/+$/, '')
  const html = join(DIST, `${limpia}.html`)
  if (limpia && existsSync(html)) return envia(req, res, html)
  if (SPA.test(ruta)) return envia(req, res, join(DIST, 'app.html'))
  return envia(req, res, join(DIST, '404.html'), 404)
}).listen(PUERTO, '127.0.0.1', () => console.log(`dist/ en http://127.0.0.1:${PUERTO}`))
