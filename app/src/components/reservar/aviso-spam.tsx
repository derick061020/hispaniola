import { Mail } from 'lucide-react'
import { t, tp } from '@/lib/i18n'

// [2026-12-16, Gerencia] «Poner un pop up o algo a los clientes cuando reservan
// de por favor verificar su SPAM para la confirmación. Casi todas las
// confirmaciones van en SPAM, y esos mensajes en WhatsApp podemos disminuirlos
// con avisarles al reservar.»
//
// Por qué van a spam: los correos salen por Gmail como web@bavaroreefsgroup.com
// y el DNS de ese dominio no autoriza a Google (SPF sin Google, sin DKIM). Eso
// se arregla en el DNS, no aquí; esto solo avisa al cliente para que no escriba
// por WhatsApp preguntando por la confirmación. Si el remitente cambia
// (`hispaniola_web.mail_from` en Odoo), cambiar REMITENTE.
const REMITENTE = 'web@bavaroreefsgroup.com'
const NOMBRE_REMITENTE = 'Hispaniola Aquatic Adventures'

/** Recuadro destacado de la pantalla de «gracias»: el correo va en camino y
 *  probablemente esté en Spam. `que` cambia solo el título (el pago de grupo
 *  manda un recibo, no la confirmación de la reserva). */
export function AvisoSpam({
  email,
  que = 'confirmacion',
  className = '',
}: {
  email?: string | null
  que?: 'confirmacion' | 'recibo'
  className?: string
}) {
  const correo = (email ?? '').trim()
  return (
    <section
      role="note"
      aria-labelledby="aviso-spam-titulo"
      className={`flex gap-4 rounded-card-grande border-2 border-aqua bg-aqua-tint px-5 py-4 text-left ${className}`}
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-aqua text-white" aria-hidden="true">
        <Mail className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p id="aviso-spam-titulo" className="font-display text-base font-semibold text-navy sm:text-lg">
          {que === 'recibo' ? t('Your receipt email is on its way') : t('Your confirmation email is on its way')}
        </p>
        {correo ? (
          <p className="mt-1 text-sm text-navy-sub">
            {t('We sent it to')}{' '}
            <strong className="[overflow-wrap:anywhere] font-semibold text-navy">{correo}</strong>.
          </p>
        ) : null}
        <p className="mt-2 text-sm leading-relaxed text-navy">
          <strong className="font-semibold">{t('Please check your Spam or Junk folder')}</strong>{' '}
          {t('— it often lands there. If you find it, mark it as “Not spam”.')}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-navy-sub">
          {tp('Our emails come from {n}', { n: NOMBRE_REMITENTE })}{' '}
          <span className="[overflow-wrap:anywhere] font-semibold text-navy">&lt;{REMITENTE}&gt;</span>.{' '}
          {t('Add this address to your contacts so the next ones reach your inbox.')}
        </p>
      </div>
    </section>
  )
}

/** Línea corta junto al botón de pagar: a dónde llegará la confirmación. */
export function LineaSpam({ email, className = '' }: { email?: string | null; className?: string }) {
  const correo = (email ?? '').trim()
  return (
    <p className={`flex items-start gap-2 rounded-lg border border-linea bg-papel-hueso px-3 py-2 text-xs leading-relaxed text-navy-sub ${className}`}>
      <Mail className="mt-0.5 size-3.5 shrink-0 text-aqua-dark" aria-hidden="true" />
      <span>
        {correo ? (
          <>
            {t('Your confirmation will be sent to')}{' '}
            <strong className="[overflow-wrap:anywhere] font-semibold text-navy">{correo}</strong>.{' '}
          </>
        ) : (
          <>{t('Your confirmation will be sent by email.')}{' '}</>
        )}
        {t('If you don’t see it, check your Spam folder.')}
      </span>
    </p>
  )
}
