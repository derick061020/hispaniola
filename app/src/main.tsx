import { StrictMode, startTransition } from 'react'
import { createRoot } from 'react-dom/client'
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
void Promise.all([preparaIdioma().catch(() => {}), hojaCompleta()]).then(() => {
  const raiz = createRoot(document.getElementById('root')!)
  startTransition(() => raiz.render(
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
  </StrictMode>,
  ))
})
