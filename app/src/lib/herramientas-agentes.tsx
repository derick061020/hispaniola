/** [2026-12-02, Samuel: «Agentic Browsing» 100 en Lighthouse 13] WebMCP
 *  IMPERATIVO: herramientas que un agente de IA puede usar en esta web, con
 *  permiso del visitante, en navegadores que traen `navigator.modelContext`.
 *  Playbook: Cerebro/playbooks/pagespeed-seo-y-agentes-en-spa.md, paso 7.
 *
 *  El widget de reserva es de componentes propios (calendario, selectores),
 *  no un <form> que el agente pueda rellenar solo; por eso aquí se describen
 *  dos herramientas:
 *
 *  · `list_tours` → solo LEE: los tours con su precio «desde», duración y
 *    plazas, de los mismos datos que pinta la web (data/home.ts).
 *  · `open_tour` → NAVEGA a la ficha del tour y devuelve qué le toca hacer a
 *    la persona (elegir fecha, horario y plazas en el widget, y pulsar).
 *
 *  ⚠️ NUNCA una herramienta que reserve o cobre sola: el pago siempre lo
 *  confirma el humano. API experimental: todo va en try/catch y, si el
 *  navegador no la tiene, este componente no hace nada.
 */
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { TOURS } from '@/data/home'

type Herramienta = {
  name: string
  description: string
  inputSchema: Record<string, unknown>
  execute: (args: Record<string, unknown>) => Promise<unknown> | unknown
}
type ModelContext = {
  registerTool?: (h: Herramienta) => unknown
  unregisterTool?: (nombre: string) => unknown
  provideContext?: (c: { tools: Herramienta[] }) => unknown
}

const texto = (t: string) => ({ content: [{ type: 'text', text: t }] })

export function HerramientasAgentes() {
  const navega = useNavigate()

  useEffect(() => {
    const mc = (navigator as Navigator & { modelContext?: ModelContext }).modelContext
    if (!mc) return

    const slugs = TOURS.map((t) => t.slug)
    const herramientas: Herramienta[] = [
      {
        name: 'list_tours',
        description:
          'List the catamaran tours of Hispaniola Aquatic Adventures (Punta Cana) with their "from" price in USD, duration, audience and maximum group size. Read-only.',
        inputSchema: { type: 'object', properties: {} },
        execute: () =>
          texto(
            TOURS.map(
              (t) =>
                `${t.nombre} (${t.slug}): ${t.descripcionCorta} ${t.audienciaChip}, ${t.duracionCorta}` +
                (t.precioLight != null ? `, from US$${t.precioLight}` : '') +
                (t.maxPax ? `, up to ${t.maxPax} guests` : '') +
                `. Page: ${location.origin}/tours/${t.slug}`,
            ).join('\n') + '\nFinal prices are calculated at checkout.',
          ),
      },
      {
        name: 'open_tour',
        description:
          'Open the page of one tour, where the person can check availability and book. It does not book or pay anything: the person chooses date, time and guests in the booking widget and confirms.',
        inputSchema: {
          type: 'object',
          properties: { tour: { type: 'string', enum: slugs, description: 'Tour slug (see list_tours).' } },
          required: ['tour'],
        },
        execute: (args) => {
          const slug = String(args?.tour ?? '')
          const tour = TOURS.find((t) => t.slug === slug)
          if (!tour) return texto(`Unknown tour "${slug}". Valid values: ${slugs.join(', ')}.`)
          navega(`/tours/${tour.slug}`)
          return texto(
            `Opened ${tour.nombre}. Ask the person to pick a date, departure time and number of guests in the booking widget, then press the booking button. Payment always needs the person's confirmation.`,
          )
        },
      },
    ]

    try {
      if (mc.registerTool) {
        herramientas.forEach((h) => mc.registerTool!(h))
        return () => {
          try {
            herramientas.forEach((h) => mc.unregisterTool?.(h.name))
          } catch {
            /* API experimental: si falla al retirar, no hay nada que hacer. */
          }
        }
      }
      mc.provideContext?.({ tools: herramientas })
    } catch {
      /* API experimental: si cambia de forma, la web sigue igual. */
    }
  }, [navega])

  return null
}
