import { useRef, useState } from 'react'
import { Footer } from '@/components/home/footer'
import { HeroInterna } from '@/components/internas/hero-interna'
import { CabeceraGuias } from '@/components/guias/cabecera-guias'
import { TipsRapidos } from '@/components/guias/tips-rapidos'
import { useGuiasReveal } from '@/components/guias/use-guias-reveal'
import { Meta } from '@/components/seo/meta'
import { useDevFlag } from '@/dev/use-dev-flag'
import { t } from '@/lib/i18n'

// Página Guías (/guias) — mapea tips-for-punta-cana-....php: de página suelta
// a la página que es hoy, sin más. Mismo hero compartido (PLAN-INTERNAS-V2.md)
// que el resto de páginas internas. UNA sola sección: TipsRapidos, con las 4
// preguntas evergreen de la página vieja (esnórquel/arrecife, vela, mar,
// mariscos) — las 4 de COVID-19 de esa misma página original se dejaron
// FUERA por obsoletas, decisión de Samuel 2026-07-17.
//
// Antes la página tenía 2 bloques (TipsRapidos + ListaGuias, un índice de 5
// artículos fantasma con "próximamente" al pie) — ListaGuias NO tiene
// contraparte en la web original y el "próximamente" sonaba raro en un sitio
// live. Samuel pidió quitarlo el 2026-07-17 ("la web original no dice nada
// de eso"); sin ListaGuias, la página queda con las 4 preguntas que sí
// existen. Cuando el cliente dé el copy real de futuros artículos, cada uno
// se monta como página aparte (mismo patrón que tours/eventos), no como
// tarjeta placeholder.
//
// CORRECCIONES v1 DEL CLIENTE (2026-07-22, "Guías de Punta Cana - Ajustes
// web".pdf): TipsRapidos pasa a formato tipo revista — cada guía es una fila
// foto+texto que alterna de lado, con dato destacado y CTAs, cerrando con
// "Más guías en camino" (ver tips-rapidos.tsx). El bloque es autocontenido
// (Etiqueta+h2 propios). useGuiasReveal se engancha UNA VEZ aquí (mismo patrón
// que useSostenibilidadReveal en sostenibilidad.tsx) porque los `.guias-reveal`
// viven repartidos dentro de TipsRapidos.
export function GuiasPage() {
  const contenidoRef = useRef<HTMLDivElement>(null)

  // [dev-mode] ?dev-guias=estatico congela el reveal de scroll en su estado
  // FINAL (todo ya visible) → frame limpio para Figma. Ver dev-registry.ts.
  const [estatico, setEstatico] = useState(false)
  useDevFlag('dev-guias', (v) => {
    if (v === 'estatico') setEstatico(true)
  })
  useGuiasReveal(contenidoRef, { activo: !estatico }) // [dev-mode] gate

  return (
    <div>
      <Meta
        titulo={t('Guides')}
        descripcion={t('Real tips on snorkeling and sailing in Punta Cana: what the reef is like, how much of the trip is under sail, whether the sea is safe and what seafood we serve on board.')}
        ruta="/guides"
      />
      {/* [2026-12-02, Samuel: Accesibilidad ~100 en Lighthouse] La página no tenía <main>:
         Lighthouse (landmark-one-main) pedía exactamente uno. Envuelve del hero al
         contenido; el Footer queda fuera, como landmark propio. */}
      <main>
      <HeroInterna ctaHref="/tours">
        <CabeceraGuias />
      </HeroInterna>

      <div ref={contenidoRef} className="mx-auto max-w-contenido px-5 py-12 sm:px-10 lg:py-16">
        <TipsRapidos />
      </div>
      </main>

      <Footer />
    </div>
  )
}
