/** [2026-12-02, Auditoría SEO de Miguel] Los artículos que el equipo publica en
 *  Odoo, pedidos AL COMPILAR. Los usan genera-sitemap.mjs (para listarlos: la
 *  auditoría encontró los 5 reales fuera del sitemap) y prerender.mjs (para
 *  pintarlos en estático con su título, descripción y JSON-LD del gestor).
 *
 *  Solo lectura, contra la misma API pública que ya usa la web. Si no contesta
 *  (sin red, Odoo caído), se avisa y el build sigue sin ellos: la web los
 *  seguirá pidiendo en el navegador como hasta ahora. */
import { loadEnv } from 'vite'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')
// Misma regla que lib/blog-remoto.ts → data/blog.ts (ARTICULOS_OCULTOS).
const OCULTOS = ['comprobacion-del-blog']

function base() {
  const env = loadEnv('production', RAIZ, 'VITE_')
  const url = (env.VITE_API_URL || '').replace(/\/+$/, '')
  return url && !url.includes('localhost') ? `${url}/api/web/v1` : null
}

async function pide(ruta) {
  const r = await fetch(`${base()}${ruta}`, {
    headers: { Origin: 'https://hispaniolaaquaticadventures.com', Accept: 'application/json' },
    signal: AbortSignal.timeout(20000),
  })
  if (!r.ok) throw new Error(`${ruta}: HTTP ${r.status}`)
  const j = await r.json()
  return j.data ?? j
}

/** { lista, posts } — `posts` trae el cuerpo (body_html) solo si `conCuerpo`. */
export async function blogOdoo({ conCuerpo = false } = {}) {
  if (!base()) {
    console.warn('blog-odoo: sin VITE_API_URL de producción; se sigue sin los artículos de Odoo')
    return { lista: [], posts: {} }
  }
  try {
    const { posts = [] } = await pide('/blog')
    const lista = posts.filter((p) => !OCULTOS.includes(p.slug) && !p.seo?.noindex)
    const detalle = {}
    if (conCuerpo) {
      for (const p of lista) detalle[p.slug] = (await pide(`/blog/${encodeURIComponent(p.slug)}`)).post
    }
    return { lista, posts: detalle }
  } catch (e) {
    console.warn(`blog-odoo: la API no contestó (${e.message}); se sigue sin los artículos de Odoo`)
    return { lista: [], posts: {} }
  }
}
