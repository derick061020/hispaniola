/** [2026-12-02, PageSpeed móvil 90+ pedido por Samuel] EL ARRANQUE DE LA HOME,
 *  EN HTML ESTÁTICO.
 *
 *  Lo usa SOLO `scripts/prerender.mjs`, en Node, después de `vite build`: no
 *  entra en el bundle del navegador (nadie lo importa desde `main.tsx`).
 *
 *  Por qué existe: la web es una SPA y su `index.html` llegaba con el `#root`
 *  vacío. El titular y el poster del vídeo (el elemento LCP) no existían hasta
 *  que se descargaba y ejecutaba React — en un móvil de gama media, segundos.
 *  Aquí se pinta con React, en el servidor de build, la cabecera de la home
 *  (topbar + nav flotante + hero) con los MISMOS componentes de producción. El
 *  HTML resultante se mete en `dist/index.html` dentro de `#root`; cuando el JS
 *  llega, `createRoot().render()` lo sustituye por el árbol vivo, que es
 *  idéntico en su primer render. No se duplica diseño ni copy: si cambia el
 *  hero, cambia esto solo en el siguiente build.
 *
 *  Solo la cabecera y no la home entera: es lo que se ve en la primera
 *  pantalla, y meter el resto (≈20 secciones) engordaría el HTML sin mejorar
 *  ningún número. */
import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { Topbar } from '@/components/home/topbar'
import { NavFlotante } from '@/components/home/nav-flotante'
import { Hero } from '@/components/home/hero'
import { fijaIdiomaUI, preparaIdioma, type IdiomaUI } from '@/lib/i18n'

/** fijaIdiomaUI() escribe `document.documentElement.lang`, que en Node no
 *  existe. Se le presta un `document` de mentira SOLO durante esa llamada: si
 *  se quedara puesto, los componentes que miran `typeof document` (el portal
 *  del botón de menú en header.tsx) creerían estar en un navegador. */
async function fijaEnNode(idioma: IdiomaUI) {
  const g = globalThis as { document?: unknown }
  const habia = 'document' in g
  if (!habia) g.document = { documentElement: {} }
  try {
    fijaIdiomaUI(idioma)
    if (idioma === 'es') {
      // fijaIdiomaUI('es') pide el diccionario y no cambia hasta tenerlo:
      // se espera a que llegue (y a su propio .then) y se vuelve a fijar.
      await import('@/lib/i18n/es')
      await new Promise((r) => setTimeout(r, 0))
      fijaIdiomaUI('es')
    }
    await preparaIdioma()
  } finally {
    if (!habia) delete g.document
  }
}

export async function pintaCabeceraHome(idioma: IdiomaUI): Promise<string> {
  await fijaEnNode(idioma)
  return renderToString(
    <MemoryRouter initialEntries={['/']}>
      <Topbar />
      <NavFlotante />
      {/* Mismo envoltorio que HomePage (pages/home.tsx), con su <main>: sin
          él, el reparto de márgenes del hero cambiaría al montar React. */}
      <div className="pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
        <main>
          <Hero />
        </main>
      </div>
    </MemoryRouter>,
  )
}
