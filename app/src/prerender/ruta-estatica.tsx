/** [2026-12-02, Auditoría SEO de Miguel: «Todas las URL devuelven el mismo HTML
 *  vacío, sin título ni texto»] CADA PÁGINA INDEXABLE, EN HTML ESTÁTICO.
 *
 *  Lo usa SOLO `scripts/prerender.mjs`, en Node, después de `vite build` (no
 *  entra en el bundle del navegador). Pinta la página ENTERA de una ruta con
 *  el mismo árbol que monta `main.tsx` (idioma → moneda → App) y los mismos
 *  componentes de producción, así que el HTML que recibe el rastreador es el
 *  mismo que ve la persona. Ni copy ni diseño duplicados: si cambia una
 *  página, cambia su HTML en el siguiente build.
 *
 *  `prerender` (react-dom/static) y no `renderToString`: las
 *  páginas van con `lazy()` (App.tsx) y renderToString pintaría el «cargando»
 *  de Suspense; prerender espera a que lleguen.
 *
 *  En el navegador, `main.tsx` HIDRATA este HTML (no lo tira y lo vuelve a
 *  pintar): el visitante ve la página desde el primer byte y React se
 *  engancha encima sin parpadeo. Lo que dependa del navegador (moneda,
 *  idioma guardado, precios en vivo) se corrige solo en el primer render. */
import { prerender } from 'react-dom/static'
import { MemoryRouter } from 'react-router-dom'
import App from '@/App'
import { PREFIJO_ES, ProveedorIdioma, esRutaES, fijaIdiomaServidor } from '@/lib/i18n'
import { ProveedorMoneda } from '@/lib/proveedor-moneda'
import type { DatosMeta } from '@/components/seo/meta'

/** [2026-12-02, URLs /es/] `ruta` puede ser inglesa ('/tours') o española
 *  ('/es/tours', '/es/'): se pinta en su idioma, con el mismo `basename` que
 *  pone main.tsx en el navegador, así la hidratación cuadra. */
export async function pintaRuta(ruta: string): Promise<{ html: string; meta: DatosMeta | undefined }> {
  const es = esRutaES(ruta)
  await fijaIdiomaServidor(es ? 'es' : 'en')
  const g = globalThis as { __HAA_META__?: DatosMeta }
  delete g.__HAA_META__
  const { prelude } = await prerender(
    <MemoryRouter initialEntries={[ruta]} basename={es ? PREFIJO_ES : undefined}>
      <ProveedorIdioma>
        <ProveedorMoneda>
          <App />
        </ProveedorMoneda>
      </ProveedorIdioma>
    </MemoryRouter>,
    { onError: (e) => console.error(`prerender ${ruta}:`, e instanceof Error ? e.message : e) },
  )
  return { html: await new Response(prelude).text(), meta: g.__HAA_META__ }
}
