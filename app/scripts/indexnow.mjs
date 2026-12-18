/** IndexNow: avisa a Bing (y a Yandex, Seznam, Naver…) de las URLs del sitemap.
 *
 *  [2026-12-18, Gerencia (Sr. Fernando), informe de Bing Webmaster Tools:
 *  «al terminar, activar IndexNow, reenviar el sitemap y pedir un nuevo
 *  escaneo»] IndexNow es un aviso, no un rastreo: le dice al buscador «estas
 *  URLs cambiaron, pásate». Bing comparte lo que recibe con los demás motores
 *  del protocolo. Google NO lo usa (para Google: Search Console).
 *
 *  LA CLAVE. Va en `public/4c21cb7b440db3e0461c82adc0a1ad06.txt` (el build la copia a la raíz
 *  de `dist/`) y DEBE estar publicada antes de mandar nada: el buscador baja
 *  `https://hispaniolaaquaticadventures.com/<clave>.txt` y comprueba que
 *  contiene la clave. No es secreta (es pública por diseño del protocolo); solo
 *  prueba que quien avisa controla el dominio.
 *
 *  USO (desde app/, DESPUÉS de desplegar el build que trae la clave):
 *
 *    node scripts/indexnow.mjs            → solo enseña lo que mandaría (no envía)
 *    node scripts/indexnow.mjs --enviar   → lo manda a api.indexnow.org
 *
 *  Lee las URLs de `dist/sitemap.xml` (o `public/sitemap.xml` si no hay build).
 *  Comprueba primero que la clave responde en producción; si no, no envía.
 *  Respuestas: 200/202 = recibido; 403 = la clave no está publicada o no
 *  coincide; 422 = alguna URL no es del dominio; 429 = demasiados avisos.
 *  No hace falta repetirlo en cada despliegue con todo el sitemap: basta tras
 *  cambios grandes (como este) o con las URLs que cambien.
 */
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')
const HOST = 'hispaniolaaquaticadventures.com'
const CLAVE = '4c21cb7b440db3e0461c82adc0a1ad06'
const URL_CLAVE = `https://${HOST}/${CLAVE}.txt`
const enviar = process.argv.includes('--enviar')

const fichero = [join(RAIZ, 'dist', 'sitemap.xml'), join(RAIZ, 'public', 'sitemap.xml')].find(existsSync)
if (!fichero) throw new Error('indexnow: no hay sitemap.xml (¿falta npm run build?)')
const urls = [...readFileSync(fichero, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
const ajenas = urls.filter((u) => new URL(u).host !== HOST || u.includes('?'))
if (ajenas.length) throw new Error(`indexnow: URLs que no son limpias o no son del dominio: ${ajenas.join(' ')}`)

console.log(`indexnow: ${urls.length} URLs de ${fichero.replace(RAIZ + '/', '')}`)
if (!enviar) {
  for (const u of urls) console.log('  ' + u)
  console.log('\nNo se ha enviado nada. Para mandarlo: node scripts/indexnow.mjs --enviar')
  process.exit(0)
}

const publicada = await fetch(URL_CLAVE).then(async (r) => (r.ok ? (await r.text()).trim() : null)).catch(() => null)
if (publicada !== CLAVE) {
  console.error(`indexnow: ${URL_CLAVE} no devuelve la clave. Despliega el build primero. No se envía nada.`)
  process.exit(1)
}

const r = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: CLAVE, keyLocation: URL_CLAVE, urlList: urls }),
})
console.log(`indexnow: respuesta ${r.status} ${r.statusText}`)
if (![200, 202].includes(r.status)) process.exit(1)
