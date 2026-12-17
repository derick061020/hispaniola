import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { CheckCircle2, Lock, Minus, Plus, Users } from 'lucide-react'
import { Footer } from '@/components/home/footer'
import { Meta } from '@/components/seo/meta'
import { FormularioStripe, type EstadoFormularioStripe } from '@/components/pagos/formulario-stripe'
import { Spinner } from '@/components/ui/spinner'
import { AvisoSpam } from '@/components/reservar/aviso-spam'
import { confirmarPagoGrupo, obtenerConfig, obtenerPagoGrupo, pagarPagoGrupo, type PagoGrupo } from '@/lib/api/api'
import { formatoDinero } from '@/data/home'
import { idiomaUI, t, tp } from '@/lib/i18n'

// PAGO POR GRUPOS — [2026-12-09/10, Sr. Fernando, Gerencia]
//
// El organizador reserva, paga su depósito y recibe este enlace para el grupo.
// Cada integrante entra, elige por cuántas personas paga (1, 2, 3…), escribe su
// nombre y su correo y paga el importe COMPLETO (sin depósito) con tarjeta. El
// importe lo calcula Odoo (personas × precio por persona de la reserva), y cada
// pago se suma a la reserva original. Cuando el grupo está completo, el enlace
// deja de admitir pagos. Ver hispaniola_web/models/pago_grupo.py.

function fecha(iso: string | null) {
  if (!iso) return ''
  const d = new Date(iso + 'T12:00:00')
  return d.toLocaleDateString(idiomaUI() === 'es' ? 'es-DO' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

export function PagoGrupoPage() {
  const { token = '' } = useParams()
  const [params] = useSearchParams()
  const [grupo, setGrupo] = useState<PagoGrupo | null>(null)
  const [cargando, setCargando] = useState(true)
  const [noExiste, setNoExiste] = useState(false)
  const [personas, setPersonas] = useState(1)
  const [nombre, setNombre] = useState('')
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pagado, setPagado] = useState<{ personas: number; importe: number } | null>(null)
  const [estadoStripe, setEstadoStripe] = useState<EstadoFormularioStripe | null>(null)
  const pagar = useRef<(() => void) | null>(null)
  const ultimo = useRef<{ personas: number; importe: number } | null>(null)

  const recargar = () =>
    obtenerPagoGrupo(token)
      .then((g) => {
        setGrupo(g)
        setPersonas((p) => Math.max(1, Math.min(p, g.pending_people || 1)))
      })
      .catch(() => setNoExiste(true))
      .finally(() => setCargando(false))

  useEffect(() => {
    recargar()
    obtenerConfig()
      .then((c) => setClave(c.payments.stripe.enabled ? c.payments.stripe.publishable_key || null : null))
      .catch(() => setClave(null))
    // Vuelta de un método que sale del sitio (3-D Secure, Cash App…).
    const intento = params.get('payment_intent')
    if (intento) {
      confirmarPagoGrupo(token, intento)
        .then((r) => { setGrupo(r.group); setPagado({ personas: 0, importe: 0 }) })
        .catch(() => undefined)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  const importe = useMemo(() => {
    if (!grupo) return 0
    return Math.min(personas * grupo.price_per_person, grupo.balance)
  }, [grupo, personas])
  const correoValido = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo.trim())
  const datosOk = nombre.trim().length > 1 && correoValido

  if (cargando) {
    return <div className="grid min-h-screen place-items-center bg-papel-hueso"><Spinner /></div>
  }

  return (
    <div className="min-h-screen bg-papel-hueso">
      <Meta titulo={t('Group payment')} descripcion={t('Pay your share of the group booking.')} ruta={`/group-pay/${token}`} indexable={false} />
      <main className="mx-auto max-w-2xl px-5 pb-16 pt-28 sm:px-8">
        {noExiste || !grupo ? (
          <div className="rounded-card-grande bg-white p-6 text-center shadow-sm">
            <h1 className="font-display text-h3 font-semibold text-navy">{t('This payment link does not exist')}</h1>
            <p className="mt-2 text-sm text-navy-sub">{t('Ask the organizer of your group to send you the link again.')}</p>
          </div>
        ) : (
          <>
            <p className="font-display text-xs font-semibold uppercase tracking-wide text-aqua-dark">{t('Group payment')}</p>
            <h1 className="mt-1 font-display text-h2 font-semibold text-navy">{grupo.tour}</h1>
            <p className="mt-1 text-sm text-navy-sub">
              {fecha(grupo.date)}{grupo.time ? ` · ${grupo.time}` : ''}
              {grupo.organizer ? ` · ${tp('Organized by {n}', { n: grupo.organizer })}` : ''}
            </p>

            {/* Progreso del grupo, en vivo */}
            <section className="mt-6 rounded-card-grande bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between text-sm">
                <span className="inline-flex items-center gap-2 font-semibold text-navy">
                  <Users className="size-4 text-aqua-dark" aria-hidden="true" />
                  {tp('{a} of {b} people paid', { a: grupo.paid_people, b: grupo.total_people })}
                </span>
                <span className="text-navy-sub">{tp('{n} left', { n: grupo.pending_people })}</span>
              </div>
              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-aqua-tint">
                <div className="h-full rounded-full bg-aqua transition-all"
                  style={{ width: `${grupo.total_people ? (grupo.paid_people / grupo.total_people) * 100 : 0}%` }} />
              </div>
              <p className="mt-3 text-xs text-navy-soft">
                {tp('Price per person: {p}', { p: formatoDinero(grupo.price_per_person) })} ·{' '}
                {tp('Collected so far: {c}', { c: formatoDinero(grupo.collected) })}
              </p>
              {grupo.payers.length ? (
                <p className="mt-2 text-xs text-navy-soft">
                  {t('Already paid:')} {grupo.payers.map((p) => `${p.name || '—'} (${p.people})`).join(', ')}
                </p>
              ) : null}
            </section>

            {pagado ? (
              <section className="mt-6 rounded-card-grande bg-white p-6 text-center shadow-sm">
                <CheckCircle2 className="mx-auto size-10 text-aqua" aria-hidden="true" />
                <h2 className="mt-3 font-display text-h3 font-semibold text-navy">{t('Payment received. Thank you!')}</h2>
                <p className="mt-2 text-sm text-navy-sub">
                  {pagado.personas
                    ? tp('You paid for {n} people · {i}. Your receipt is on its way to your email.', { n: pagado.personas, i: formatoDinero(pagado.importe) })
                    : t('Your receipt is on its way to your email.')}
                </p>
                {/* [2026-12-16, Gerencia] El recibo también suele caer en Spam. */}
                <AvisoSpam email={correoValido ? correo : null} que="recibo" className="mt-5" />
              </section>
            ) : !grupo.open ? (
              <section className="mt-6 rounded-card-grande bg-white p-6 text-center shadow-sm">
                <CheckCircle2 className="mx-auto size-10 text-aqua" aria-hidden="true" />
                <h2 className="mt-3 font-display text-h3 font-semibold text-navy">{t('This group is fully paid')}</h2>
                <p className="mt-2 text-sm text-navy-sub">{t('This link no longer accepts payments. See you on board!')}</p>
              </section>
            ) : (
              <section className="mt-6 rounded-card-grande bg-white p-5 shadow-sm">
                <h2 className="font-display text-lg font-semibold text-navy">{t('How many people are you paying for?')}</h2>
                <div className="mt-3 flex items-center gap-3">
                  <button type="button" aria-label={t('Fewer people')} disabled={personas <= 1}
                    onClick={() => setPersonas((p) => Math.max(1, p - 1))}
                    className="grid size-10 place-items-center rounded-full border border-linea text-navy disabled:opacity-40">
                    <Minus className="size-4" />
                  </button>
                  <span className="min-w-10 text-center font-display text-2xl font-semibold text-navy tabular-nums">{personas}</span>
                  <button type="button" aria-label={t('More people')} disabled={personas >= grupo.pending_people}
                    onClick={() => setPersonas((p) => Math.min(grupo.pending_people, p + 1))}
                    className="grid size-10 place-items-center rounded-full border border-linea text-navy disabled:opacity-40">
                    <Plus className="size-4" />
                  </button>
                  <span className="ml-auto text-right">
                    <span className="block text-xs text-navy-soft">{t('Total to pay')}</span>
                    <span className="font-display text-2xl font-semibold text-navy tabular-nums">{formatoDinero(importe)}</span>
                  </span>
                </div>
                <p className="mt-2 text-xs text-navy-soft">{t('Full payment only: no deposit on group links.')}</p>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-semibold text-navy">{t('Your name')}</span>
                    <input value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="name"
                      className="mt-1 w-full rounded-btn border border-linea bg-papel px-3 py-2 text-sm text-navy focus:border-aqua focus:outline-none focus:ring-2 focus:ring-aqua/20" />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-navy">{t('Your email (for the receipt)')}</span>
                    <input type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} autoComplete="email" placeholder="name@email.com"
                      className="mt-1 w-full rounded-btn border border-linea bg-papel px-3 py-2 text-sm text-navy focus:border-aqua focus:outline-none focus:ring-2 focus:ring-aqua/20" />
                  </label>
                </div>

                <div className="mt-5">
                  {clave ? (
                    <FormularioStripe
                      key={personas}
                      clave={clave}
                      importe={importe}
                      facturacion={{ nombre: nombre.trim() || 'Guest', email: correoValido ? correo.trim() : undefined }}
                      obtenerSecreto={async () => {
                        const r = await pagarPagoGrupo(token, { people: personas, name: nombre.trim(), email: correo.trim() })
                        ultimo.current = { personas: r.people, importe: r.amount }
                        return { client_secret: r.client_secret, amount: r.amount }
                      }}
                      returnUrl={`${window.location.origin}/group-pay/${encodeURIComponent(token)}`}
                      antesDeAbrir={() => datosOk}
                      onPagado={async (id) => {
                        if (id) { try { await confirmarPagoGrupo(token, id) } catch { /* llega por webhook */ } }
                        setPagado(ultimo.current ?? { personas, importe })
                        recargar()
                      }}
                      onError={setError}
                      onEstado={setEstadoStripe}
                      registraPagar={(fn) => { pagar.current = fn }}
                      desactivado={!datosOk}
                    />
                  ) : (
                    <p className="text-sm text-navy-sub">{t('Card payments are not available right now. Please try again later.')}</p>
                  )}
                </div>

                {error ? (
                  <p role="alert" className="mt-3 rounded-lg border border-coral/40 bg-coral/5 px-3 py-2 text-xs text-navy-sub">{error}</p>
                ) : null}

                <button type="button" disabled={!datosOk || !estadoStripe?.completo || !!estadoStripe?.procesando}
                  onClick={() => { setError(null); pagar.current?.() }}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-btn bg-coral px-5 py-3 font-semibold text-white disabled:opacity-50">
                  {estadoStripe?.procesando ? <Spinner /> : <Lock className="size-4" aria-hidden="true" />}
                  {tp('Pay {i}', { i: formatoDinero(importe) })}
                </button>
                {!datosOk ? <p className="mt-2 text-center text-xs text-navy-soft">{t('Write your name and email to pay.')}</p> : null}
              </section>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  )
}
