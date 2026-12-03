import { StrictMode, startTransition } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { ProveedorIdioma, preparaIdioma } from '@/lib/i18n'
import { ProveedorMoneda } from '@/lib/proveedor-moneda'
import { recordarOrigenVisita } from '@/lib/origen-visita'
import { iniciaPausaAnimaciones } from '@/lib/pausa-animaciones'

// Antes de pintar nada: si la URL trae la campaña (`?utm_campaign=…` de un
// anuncio de Meta), se guarda para que llegue a Odoo aunque el visitante
// navegue tres páginas antes de reservar. Ver lib/origen-visita.ts.
recordarOrigenVisita()
// [2026-12-01] Congela las animaciones CSS de lo que no está en pantalla.
iniciaPausaAnimaciones()

// [2026-12-01] El diccionario español ya no viaja en el bundle (ver
// lib/i18n/nucleo.ts). Quien entra en inglés no espera nada; quien entra en
// español espera al trozo del diccionario, que se pide en paralelo con el resto.
// Si el trozo no llega (red caída), se pinta igual: en inglés, no en blanco.
//
// [2026-12-02, PageSpeed móvil 90+] En la home, la hoja de estilos completa ya
// no bloquea el pintado: el HTML trae la cabecera prerenderizada con su CSS
// crítico en línea y la hoja llega con `media="print"` hasta cargar (ver
// scripts/prerender.mjs). React pinta la home ENTERA, así que espera a esa
// hoja: si montara antes, las secciones de abajo saldrían un instante sin
// estilo y saltarían al llegar (CLS). En el resto de rutas la hoja es normal
// y ya está cargada: no se espera nada.
function hojaCompleta(): Promise<void> {
  const hoja = document.querySelector<HTMLLinkElement>('link[rel="stylesheet"][media="print"]')
  if (!hoja || hoja.sheet) return Promise.resolve()
  return new Promise((listo) => {
    hoja.addEventListener('load', () => listo(), { once: true })
    hoja.addEventListener('error', () => listo(), { once: true })
  })
}

// [2026-12-02, PageSpeed móvil 90+] El primer render va en `startTransition`:
// React lo hace a trozos (cede el hilo cada ~5 ms) en vez de en una sola tarea
// de ~440 ms (medida en un móvil simulado), que era lo que más sumaba al
// «Total Blocking Time». El visitante no ve la diferencia: lo que hay en
// pantalla mientras tanto es la cabecera prerenderizada.
// [2026-12-02, Auditoría SEO de Miguel] El <head> estático que escribe el
// prerender (título, descripción, canonical, robots: `data-ssr-head`) se
// retira al arrancar: a partir de aquí los pone <Meta> y, si se quedaran, la
// pestaña seguiría con el título de la primera página al navegar.
document.querySelectorAll('[data-ssr-head]').forEach((n) => n.remove())

const contenedor = document.getElementById('root')!
// [2026-12-02, Auditoría SEO] Las páginas internas llegan PINTADAS desde el
// servidor (`#root[data-ssr]`, scripts/prerender.mjs). En inglés, React las
// HIDRATA: se engancha al HTML que ya se ve en vez de tirarlo y volver a
// pintar. En español el HTML está en inglés (oculto por CSS hasta aquí, ver el
// prerender): se vacía y se pinta como siempre.
const hidratar = contenedor.hasAttribute('data-ssr') && document.documentElement.lang !== 'es'
if (contenedor.hasAttribute('data-ssr') && !hidratar) {
  contenedor.innerHTML = ''
  contenedor.removeAttribute('data-ssr')
}

/** [2026-12-02] El prerender deja los vídeos sin `src` (`data-ssr-src`) para
 *  que no compitan con la foto del hero; aquí, ya con React en marcha, se les
 *  devuelve. La hidratación no lo haría sola: no corrige atributos. */
function devuelveVideos() {
  const videos = new Set<HTMLVideoElement>()
  // [2026-12-02] También el `poster` (el prerender lo deja en `data-ssr-poster`).
  document.querySelectorAll<HTMLVideoElement>('video[data-ssr-poster]').forEach((v) => {
    v.setAttribute('poster', v.getAttribute('data-ssr-poster')!)
    v.removeAttribute('data-ssr-poster')
  })
  document.querySelectorAll<HTMLElement>('[data-ssr-src]').forEach((el) => {
    el.setAttribute('src', el.getAttribute('data-ssr-src')!)
    el.removeAttribute('data-ssr-src')
    const video = el instanceof HTMLVideoElement ? el : el.closest('video')
    if (video) videos.add(video)
  })
  videos.forEach((v) => {
    if (v.querySelector('source')) v.load()
    if (v.autoplay) void v.play().catch(() => {})
  })
}

const arbol = (
  <StrictMode>
    <BrowserRouter>
      {/* Envuelve al router, no al reves: al cambiar de idioma se remonta el
          arbol entero (ver proveedor.tsx) y la ruta actual tiene que
          sobrevivir a ese remonte — quien cambia a español leyendo una ficha
          se queda en su ficha, no vuelve a la home. */}
      <ProveedorIdioma>
        {/* Dentro del idioma: cambiarlo remonta todo igualmente, y así el
            formato de número (es-DO / en-US) ya está puesto cuando se pintan
            los precios convertidos. */}
        <ProveedorMoneda>
          <App />
        </ProveedorMoneda>
      </ProveedorIdioma>
    </BrowserRouter>
  </StrictMode>
)

void Promise.all([preparaIdioma().catch(() => {}), hojaCompleta()]).then(() => {
  if (hidratar) {
    // Lo que dependa del navegador (moneda elegida, precios en vivo) puede no
    // cuadrar con el HTML de build: React lo repinta solo y lo avisa como
    // error «recuperable». No es un fallo: se calla para no ensuciar la consola.
    // Para depurarlo: localStorage.setItem('hispaniola.depura-hidratacion', '1').
    const depura = (() => {
      try {
        return localStorage.getItem('hispaniola.depura-hidratacion') === '1'
      } catch {
        return false
      }
    })()
    hydrateRoot(contenedor, arbol, {
      onRecoverableError: (e, info) => {
        if (depura) console.warn('[hidratación]', e, info?.componentStack)
      },
    })
    devuelveVideos()
    return
  }
  const raiz = createRoot(contenedor)
  startTransition(() => raiz.render(arbol))
})
