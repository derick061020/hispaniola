import { StrictMode } from 'react'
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
void preparaIdioma().catch(() => {}).then(() => createRoot(document.getElementById('root')!).render(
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
