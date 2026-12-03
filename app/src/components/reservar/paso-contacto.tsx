import { AlertCircle, Sparkles } from 'lucide-react'
import { useId, useState } from 'react'
import { Campo } from '@/components/ui/campo'
import { CampoTelefono } from '@/components/ui/campo-telefono'
import { nombreCompletoValido, OCASIONES, type DatosCelebracion, type DatosContacto } from '@/components/reservar/tipos'
import { t } from '@/lib/i18n'

// Paso «Contacto» del funnel. Como Viator (2026-07-17, Samuel: "Viator dice para
// qué se usará la información, hagámoslo también"): un subtítulo general + una
// línea de microcopy bajo cada campo explicando para qué se pide. Nombre y
// apellidos en 2 columnas; email para la confirmación; teléfono para avisos de
// última hora. El gancho de marca sigue siendo el trato directo (WhatsApp con
// el equipo del barco).
//
// 2026-08-07 (pedido de Samuel): cierra el paso «¿Celebras algo especial?»,
// opcional y de un clic. Ver el comentario de `Ocasion` en tipos.ts — la
// pregunta ya existía en la pantalla de gracias, pero llegaba tarde.
//
// 2026-08-07 (pedido de Samuel): FUERA el campo «Confirm your email». Era un
// campo más que rellenar —y el único que podía bloquear «Continuar» sin que el
// visitante hubiera escrito nada mal— a cambio de cazar erratas que el propio
// type="email" y la pantalla de gracias ya dejan ver. El resumen del paso 1
// imprime el correo tal cual se escribió, así que sigue habiendo dónde
// revisarlo antes de pagar.
// [2026-09-25, auditoria CRO del 21 de septiembre] GUARDAR AL SALIR DEL CAMPO.
//
// El pedido nacia al ENTRAR en /book/:slug —con su precio, su fecha y sus
// personas— pero el contacto no viajaba hasta que la persona pulsaba
// «Continue». Quien escribia su email y se iba antes de pulsar dejaba un
// pedido con importe y sin un solo dato para contactarle.
//
// Medido del 15 al 21 de septiembre sobre el export de Web Orders: 65 pedidos
// sin completar por 42.233 US$, y solo 9 de ellos —el 14%— tenian contacto.
// Los otros 56, 37.802 US$, se fueron anonimos. De los 9 con contacto, 3
// volvieron y compraron.
//
// `onBlur` y no `onChange`: se guarda cuando la persona termina de escribir el
// campo, no en cada tecla. `sincronizar` ya acumula los parches y espera 600 ms,
// asi que esto no multiplica las llamadas ni pisa lo que ya habia.
export function PasoContacto({
  datos,
  onCambio,
  onGuardarContacto,
  celebracion,
  onCambioCelebracion,
  aceptaMarketing = false,
  onCambioMarketing,
}: {
  datos: DatosContacto
  onCambio: (parcial: Partial<DatosContacto>) => void
  /** Se llama al SALIR de email o telefono. Manda solo ese dato: el backend
   *  escribe unicamente los campos que recibe, asi que no borra el resto. */
  onGuardarContacto?: (parcial: { email?: string; phone?: string }) => void
  celebracion: DatosCelebracion
  onCambioCelebracion: (parcial: Partial<DatosCelebracion>) => void
  /** [27/11, Marketing] Autorización de marketing. Empieza SIEMPRE sin marcar:
   *  el consentimiento tiene que ser un gesto del cliente, nunca un valor por
   *  defecto. */
  aceptaMarketing?: boolean
  onCambioMarketing?: (acepta: boolean) => void
}) {
  const [nombreTocado, setNombreTocado] = useState(false)
  const idAvisoNombre = useId()
  const nombreMal = nombreTocado && datos.nombre.trim() !== '' && !nombreCompletoValido(datos.nombre)

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="font-display text-h3 font-semibold text-navy">{t('Contact details')}</h2>
        <p className="mt-1 text-sm text-navy-sub">
          {t('We’ll use this information to send you your confirmation and to let you know about anything new with your booking. No spam.')}
        </p>
        {/* [2026-09-25] Se dice que el dato se guarda al escribirlo, porque a
            partir de ahora es verdad: el email viaja al salir del campo, no al
            pulsar «Continue». Si se va a usar para contactar, hay que avisarlo
            donde se escribe y no enterrado en la politica de privacidad. */}
        <p className="mt-2 text-xs text-navy-soft">
          {t('We save your email and phone as you type them, so we can get in touch if you don’t finish your booking. You can ask us to delete them at any time.')}
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {/* [2026-12-03, Melvin, punto 8] El correo PRIMERO: el 70 % de los que
            abren el checkout se va en este paso sin dejar nada. Con el correo
            arriba (y guardado al salir del campo) se le puede recuperar con el
            seguimiento de correos aunque no rellene el resto. */}
        <div>
          <Campo
            etiqueta={t('Email')}
            type="email"
            autoComplete="email"
            placeholder={t('you@email.com')}
            value={datos.email}
            onChange={(e) => onCambio({ email: e.target.value })}
            onBlur={(e) => {
              const email = e.target.value.trim()
              // Solo si parece un correo: guardar «juan@» no sirve para nada y
              // dejaria un dato roto en el pedido.
              if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                onGuardarContacto?.({ email })
              }
            }}
          />
          <p className="mt-1.5 text-xs text-navy-soft">{t('We’ll send your booking confirmation to this address.')}</p>
        </div>

        {/* [2026-10-03, Derick: «junta nombre y apellido en uno solo como
            nombre completo, con un ejemplo en el input que diga John Doe, y el
            sistema pida un mínimo de 2 palabras con una advertencia clara»] */}
        <div>
          <Campo
            etiqueta={t('Full name')}
            autoComplete="name"
            placeholder="John Doe"
            value={datos.nombre}
            onChange={(e) => onCambio({ nombre: e.target.value })}
            // El aviso NO salta mientras se escribe: a la primera letra el
            // nombre siempre tiene una sola palabra, y regañar a alguien que
            // va por la mitad es la forma más rápida de que abandone. Se
            // comprueba al SALIR del campo.
            onBlur={() => setNombreTocado(true)}
            aria-invalid={nombreMal || undefined}
            aria-describedby={nombreMal ? idAvisoNombre : undefined}
            className={nombreMal ? 'ring-2 ring-coral focus:ring-coral' : ''}
          />
          {nombreMal ? (
            <p id={idAvisoNombre} role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-coral">
              <AlertCircle className="mt-px size-3.5 shrink-0" aria-hidden="true" />
              {t('Please enter your first name and your last name, as they appear on your ID — for example John Doe.')}
            </p>
          ) : (
            <p className="mt-1.5 text-xs text-navy-soft">
              {t('As it appears on the ID you’ll bring on the day of the tour.')}
            </p>
          )}
        </div>

        {/* [2026-08-25, pedido de Samuel] Prefijo de pais aparte. Sin el
            llegaban numeros locales imposibles de marcar desde RD y el aviso
            de ultima hora se quedaba sin enviar — ver `lib/telefono.ts`. */}
        <div>
          <CampoTelefono
            etiqueta={t('WhatsApp / phone')}
            prefijo={datos.prefijo}
            numero={datos.telefono}
            onCambio={(parcial) =>
              onCambio({
                ...(parcial.prefijo !== undefined ? { prefijo: parcial.prefijo } : {}),
                ...(parcial.numero !== undefined ? { telefono: parcial.numero } : {}),
              })
            }
            onSalir={() => {
              const numero = datos.telefono.trim()
              // Seis digitos es el minimo que puede ser un telefono de verdad.
              if (numero.replace(/\D/g, '').length >= 6) {
                onGuardarContacto?.({ phone: `${datos.prefijo} ${numero}`.trim() })
              }
            }}
          />
          <p className="mt-1.5 text-xs text-navy-soft">
            {t('Only to let you know about last-minute changes, for example if the weather forces us to move the tour.')}
          </p>
        </div>

        {/* [27/11, Marketing: «hoy ningún cliente tiene marcado
            marketing_opt_in»] Casilla de autorización de marketing. Opcional y
            SIN MARCAR por defecto: el permiso solo vale si lo da la persona.
            Va justo debajo del teléfono porque es de esos dos datos —email y
            WhatsApp— de los que habla. Marcarla apunta en la ficha del cliente
            `marketing_opt_in` con su fecha; desmarcarla no borra un permiso que
            ya hubiera dado antes (la baja va por el enlace de los correos). */}
        {onCambioMarketing ? (
          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-linea px-3 py-2.5">
            <input
              type="checkbox"
              className="mt-0.5 size-4 shrink-0 accent-aqua"
              checked={aceptaMarketing}
              onChange={(e) => onCambioMarketing(e.target.checked)}
            />
            <span className="text-sm leading-relaxed text-navy-sub">
              {t('I’d like to receive offers and news from Hispaniola by email/WhatsApp')}
              <span className="mt-0.5 block text-xs text-navy-soft">
                {t('Optional. You can unsubscribe at any time.')}
              </span>
            </span>
          </label>
        ) : null}

        {/* [2026-10-03, Derick: «quita del checkout el apartado de idioma de
            los correos»] Aquí se elegía en qué lengua le escribía Odoo a este
            cliente. Con la web en inglés solamente, preguntarlo era ofrecer una
            elección que ya no tiene sentido: el pedido web nace con
            `language = english` por defecto en Odoo, así que todos los correos
            salen en inglés sin que haya que mandar nada.

            La ficha del cliente CONSERVA el campo y la oficina lo sigue
            cambiando desde el back-office y desde /account: hay clientes que
            piden sus correos en español y esos se siguen atendiendo. Lo que se
            quita es la pregunta en mitad del pago. */}
      </div>

      {/* CELEBRACIÓN (opcional). Va al final del paso y sobre papel-hueso para
          que se lea como un extra y no como un campo más que hay que rellenar:
          quien solo quiere reservar sigue de largo hasta «Continuar». El campo
          de texto solo aparece con una ocasión elegida — un input libre siempre
          visible pesa, y sin ocasión no hay nada que detallar. */}
      <div className="rounded-card border border-linea bg-papel-hueso p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <Sparkles className="mt-0.5 size-5 shrink-0 text-coral" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="font-display text-base font-semibold text-navy">
              {t('Celebrating something special?')}{' '}
              <span className="text-sm font-normal text-navy-soft">{t('(optional)')}</span>
            </p>
            <p className="mt-1 text-sm text-navy-sub">
              {t('Tell us now and the crew will know before you step on board.')}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {OCASIONES.map((o) => {
                const activa = celebracion.ocasion === o.id
                return (
                  <button
                    key={o.id}
                    type="button"
                    aria-pressed={activa}
                    // Segundo clic en la misma píldora la deselecciona: es un
                    // campo opcional, tiene que poder quedarse vacío después
                    // de haberlo tocado.
                    onClick={() =>
                      onCambioCelebracion({
                        ocasion: activa ? null : o.id,
                        ...(o.id === 'ninguna' ? { nota: '' } : {}),
                      })
                    }
                    className={`rounded-chip border px-3 py-1.5 text-sm font-medium transition-colors ${
                      activa
                        ? 'border-aqua bg-aqua-tint text-aqua-dark'
                        : 'border-linea bg-papel text-navy-sub hover:border-navy-soft hover:text-navy'
                    }`}
                  >
                    {o.etiqueta}
                  </button>
                )
              })}
            </div>

            {celebracion.ocasion && celebracion.ocasion !== 'ninguna' ? (
              <div className="mt-4">
                <Campo
                  etiqueta={t('Tell us more (optional)')}
                  placeholder={t('E.g. it’s Ana’s birthday, she’s turning 40')}
                  value={celebracion.nota}
                  onChange={(e) => onCambioCelebracion({ nota: e.target.value })}
                />
                <p className="mt-1.5 text-xs text-navy-soft">
                  {t('If you want something specific (a cake, decorations), we’ll arrange it over WhatsApp before the tour.')}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
