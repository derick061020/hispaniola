// CÓDIGO DEL AGENTE DE VIAJES (?ref=) — que llegue a Odoo con la reserva.
//
// [2026-12-18, Samuel / plataforma de agentes brgtravelagents.com]
// Cada agente comparte su enlace personal:
//   https://hispaniolaaquaticadventures.com/?ref=CODIGO
// o el enlace con contador de la plataforma (`/r/CODIGO/hispaniola`), que
// cuenta el clic y redirige aquí con `?ref=CODIGO&kp=r`.
//
// El cliente casi nunca reserva en la página a la que llega: navega, vuelve
// otro día… Así que el código se guarda la primera vez que aparece en la URL
// y se manda en `meta.ref` de cada llamada a Odoo (`metaOrigen()` en
// lib/api/api.ts) durante 30 días. Odoo lo guarda en el pedido
// (`haa.web.order.agente_codigo`), lo pasa a la reserva («Código de agente
// (BRG)») y avisa a la plataforma al confirmar, cobrar y cancelar. En Odoo
// manda el primero que llega: un pedido ya empezado no cambia de agente.
//
// Un enlace nuevo con otro `?ref=` pisa al anterior (último clic), igual que
// los UTM de lib/origen-visita.ts y que el snippet de la plataforma.
//
// `kp=r` solo dice que la visita llegó por el contador de la plataforma (el
// clic ya está contado allí); se guarda y se manda como `meta.kp` por si la
// plataforma lo quiere, pero no cambia nada aquí.

export type AgenteRef = {
  ref: string
  kp?: string
  /** ISO. Para caducar. */
  desde: string
}

const CLAVE = 'hispaniola.agente-ref'
const DIAS_VIGENCIA = 30

/** Como la plataforma: mayúsculas, sin espacios ni guiones, hasta 20. Los
 *  códigos reales son de 8; menos de 4 no es un código. */
export function normalizaCodigoAgente(valor: string | null | undefined): string | undefined {
  const c = String(valor ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20)
  return c.length >= 4 ? c : undefined
}

function leer(): AgenteRef | null {
  try {
    const bruto = window.localStorage.getItem(CLAVE)
    return bruto ? (JSON.parse(bruto) as AgenteRef) : null
  } catch {
    return null
  }
}

function escribir(valor: AgenteRef) {
  try {
    window.localStorage.setItem(CLAVE, JSON.stringify(valor))
  } catch {
    // localStorage lleno o bloqueado: nunca rompe la página.
  }
}

function deLaUrl(): AgenteRef | null {
  if (typeof window === 'undefined') return null
  const params = new URLSearchParams(window.location.search)
  const ref = normalizaCodigoAgente(params.get('ref'))
  if (!ref) return null
  const kp = (params.get('kp') ?? '').trim().slice(0, 8) || undefined
  return { ref, kp, desde: new Date().toISOString() }
}

function vigente(v: AgenteRef | null): v is AgenteRef {
  if (!v?.ref || !v.desde) return false
  const edad = Date.now() - new Date(v.desde).getTime()
  return edad >= 0 && edad < DIAS_VIGENCIA * 86_400_000
}

/** Llamar UNA vez al arrancar la app (main.tsx). */
export function recordarAgenteRef() {
  const nuevo = deLaUrl()
  if (nuevo) escribir(nuevo)
}

/** `{ ref, kp }` para `meta`: el de la URL actual o el guardado (≤ 30 días). */
export function agenteRef(): { ref?: string; kp?: string } {
  if (typeof window === 'undefined') return {}
  const v = deLaUrl() ?? leer()
  return vigente(v) ? { ref: v.ref, kp: v.kp } : {}
}
