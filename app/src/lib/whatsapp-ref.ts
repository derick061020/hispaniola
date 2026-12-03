// EL WHATSAPP CON CÓDIGO DE ORIGEN.
//
// [2026-12-03, Melvin, «Cambios web y Odoo antes de campañas», punto 21] Quien
// llega de un anuncio y escribe por WhatsApp en vez de reservar cierra la venta
// a mano, y en Odoo salía «Directo»: la campaña vendió y no se veía. Ahora el
// enlace lleva un mensaje ya escrito con el producto y una referencia corta de
// la visita, p. ej. «Hi! Question about Private Charter · Ref: PC-META-7F3K».
// Ventas pega la referencia en la reserva (campo «Ref. web») y Odoo pone el
// origen solo (hispaniola_aquatic/models/reservation_ref_web.py).
//
// Formato PRODUCTO-FUENTE-CÓDIGO. La fuente sale de lo guardado al aterrizar
// (lib/origen-visita.ts): anuncio pagado de Meta o de Google, u orgánico.
// ⚠️ Los códigos de FUENTE tienen que coincidir con FUENTES en Odoo.

import { origenVisita } from '@/lib/origen-visita'

export const WHATSAPP_NUMERO = '18293052804'

const PRODUCTOS: [RegExp, string, string][] = [
  [/caribbean-escape/, 'CE', 'Caribbean Escape'],
  [/coral-quest/, 'CQ', 'Coral Quest'],
  [/private-charter/, 'PC', 'Private Charter'],
  [/party-boat/, 'PB', 'Party Boat'],
  [/wedding/, 'WD', 'Weddings'],
  [/fiesta-on-deck/, 'FD', 'Fiesta on Deck'],
]

const MEDIOS_PAGO = ['cpc', 'ppc', 'paid', 'cpm', 'ads', 'display', 'sem']

function fuente(): string {
  const o = origenVisita()
  const src = (o.utm_source ?? '').toLowerCase()
  const medio = (o.utm_medium ?? '').toLowerCase()
  const pagado = MEDIOS_PAGO.some((m) => medio.includes(m)) || /gclid=|fbclid=/.test(o.landing ?? '')
  const esMeta = /facebook|fb|meta|instagram|ig/.test(src)
  if (pagado && esMeta) return 'META'
  if (pagado && /google|adwords/.test(src)) return 'GADS'
  if (/google/.test(src) || /google\./.test(o.referrer ?? '')) return 'GOOG'
  if (/instagram|ig/.test(src) || /instagram\./.test(o.referrer ?? '')) return 'IG'
  if (esMeta || /facebook\./.test(o.referrer ?? '')) return 'FB'
  if (/tiktok/.test(src) || /tiktok\./.test(o.referrer ?? '')) return 'TT'
  if (/youtube/.test(src) || /youtube\./.test(o.referrer ?? '')) return 'YT'
  if (/email|newsletter/.test(src)) return 'MAIL'
  return 'WEB'
}

/** 4 letras/cifras por visita, guardadas: la misma persona, la misma ref. */
function codigoVisita(): string {
  const CLAVE = 'hispaniola.ref-whatsapp'
  try {
    const guardado = window.localStorage.getItem(CLAVE)
    if (guardado && /^[A-Z0-9]{4}$/.test(guardado)) return guardado
    const nuevo = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, 'X')
    window.localStorage.setItem(CLAVE, nuevo)
    return nuevo
  } catch {
    return Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, 'X')
  }
}

/** Enlace de WhatsApp con mensaje y referencia. `producto` por defecto, el de la página. */
export function whatsappConRef(producto?: string): string {
  if (typeof window === 'undefined') return `https://wa.me/${WHATSAPP_NUMERO}`
  const ruta = window.location.pathname
  const hit = PRODUCTOS.find(([re]) => re.test(ruta))
  const codigo = hit?.[1] ?? 'GEN'
  const nombre = producto ?? hit?.[2] ?? 'a tour'
  const ref = `${codigo}-${fuente()}-${codigoVisita()}`
  const texto = `Hi! Question about ${nombre} · Ref: ${ref}`
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`
}
