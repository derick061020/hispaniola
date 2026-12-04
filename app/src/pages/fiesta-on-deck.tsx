import { useMemo, useState } from 'react'
import { Meta } from '@/components/seo/meta'
import { HeroFod } from '@/components/fiesta-on-deck/hero-fod'
import { CalculadoraFod } from '@/components/fiesta-on-deck/calculadora-fod'
import {
  BanderasFod,
  BarraFod,
  BuenoSaberFod,
  CelebraFod,
  CierreFod,
  CintaFod,
  ComidaFod,
  CuatroFod,
  DiaRealFod,
  GaleriaFod,
  JergaFod,
  PieFod,
  SonidoFod,
} from '@/components/fiesta-on-deck/secciones-fod'
import {
  FIESTAS_ON_DECK,
  PAX_INCLUIDOS_FOD,
  packDe,
  paquetesFod,
  type PaqueteFod,
} from '@/data/fiesta-on-deck'
import { crudo } from '@/lib/i18n'
import { BARRAS_EVENTO } from '@/data/eventos'

// /events/fiesta-on-deck-afro y /events/fiesta-on-deck-latin (2026-11-24,
// Sr. Fernando en «Hispaniola Gerencia»: «ambas landing pages deben estar
// integradas dentro de la web de Hispaniola Aquatic Adventures, no como
// páginas independientes en otra web»).
//
// UNA plantilla para las dos experiencias, como las landings de evento: lo que
// cambia sale de data/fiesta-on-deck.ts y el color de la clase del contenedor
// (.fod-afro / .fod-latin, tokens de rol en tokens.css).
//
// No reutiliza la plantilla de evento (pages/evento.tsx) a propósito: esa es
// la línea «Charter Premium» de Hispaniola (blanco, navy, aqua con cuentagotas)
// y Fiesta on Deck es una marca con su propia línea visual —negro y amarillo,
// azul bandera— que Marketing pidió mantener. Lo que SÍ comparte con el resto
// del sitio: el header, el footer, el menú Events, las fotos reales y las
// reglas de precio del tarifario de eventos.
//
// Orden de secciones = el de las referencias:
//   hero · cinta · cuatro cosas · sonido · cinta de ritmos ·
//   open bar (25/11, antes de la comida) · comida ·
//   (Latin: banderas) · Celebration Packs · Build your party · galería ·
//   (Afro: un día real | Latin: habla como local) · bueno saber · cierre.
export function FiestaOnDeckPage({ slug }: { slug: 'fiesta-on-deck-afro' | 'fiesta-on-deck-latin' }) {
  const fiesta = FIESTAS_ON_DECK[slug]
  // El menú del paquete Food viaja en inglés (crudo) y se traduce al pintar.
  const paquetes = useMemo(() => paquetesFod(crudo(fiesta).menuPaqueteFood), [fiesta])

  // Paquete e invitados viven aquí: los usan la calculadora y los Celebration
  // Packs (que se desbloquean por el total), y las banderas de la Latin viajan
  // dentro del pedido.
  const [paquete, setPaquete] = useState<PaqueteFod['id']>('snacks')
  const [invitados, setInvitados] = useState(20)
  const [banderas, setBanderas] = useState<string[]>([])
  // [2026-11-25] La barra: Caribbean (incluida) por defecto. La eligen las
  // tarjetas del open bar y el selector de la calculadora.
  const [barra, setBarra] = useState(BARRAS_EVENTO[0].id)

  const p = paquetes.find((x) => x.id === paquete) ?? paquetes[0]
  // ⚠️ La barra cuenta para el Celebration Pack: el pack se decide por el
  // «party total, before discounts», y la barra es parte de ese total. Las
  // referencias no tenían barra, así que esto es una lectura, no un dato:
  // confirmar con Miguel.
  const extraBarra = (BARRAS_EVENTO.find((b) => b.id === barra)?.extraPorPersona ?? 0) * invitados
  const bruto = p.precioBase + Math.max(0, invitados - PAX_INCLUIDOS_FOD) * p.porPersonaExtra + extraBarra
  const pack = packDe(bruto)
  const esLatin = fiesta.marca === 'latin'

  return (
    <div className={`fod-${fiesta.marca} overflow-x-clip bg-fod-fondo`}>
      <Meta titulo={`Fiesta on Deck ${fiesta.nombre}`} descripcion={fiesta.metaDescripcion} ruta={`/events/${slug}`} />
      {/* [2026-12-02, Samuel: Accesibilidad ~100 en Lighthouse] La página no tenía <main>:
         Lighthouse (landmark-one-main) pedía exactamente uno. Envuelve del hero al
         contenido; el Footer queda fuera, como landmark propio. */}
      <main>
      <HeroFod fiesta={fiesta} />
      <CintaFod items={fiesta.cinta} banderas={esLatin} />
      <CuatroFod fiesta={fiesta} />
      <SonidoFod fiesta={fiesta} />
      <CintaFod items={fiesta.sonido.estilos} invertida />
      <BarraFod marca={fiesta.marca} elegida={barra} onElegir={setBarra} />
      <ComidaFod fiesta={fiesta} />
      {esLatin ? <BanderasFod elegidas={banderas} onCambiar={setBanderas} /> : null}
      <CelebraFod packActual={pack} />
      <CalculadoraFod
        fiesta={fiesta}
        paquetes={paquetes}
        paquete={paquete}
        onPaquete={setPaquete}
        invitados={invitados}
        onInvitados={setInvitados}
        banderas={banderas}
        barra={barra}
        onBarra={setBarra}
      />
      <GaleriaFod fiesta={fiesta} />
      {esLatin ? <JergaFod fiesta={fiesta} /> : <DiaRealFod fiesta={fiesta} />}
      <BuenoSaberFod />
      <CierreFod fiesta={fiesta} desde={paquetes[0].precioBase} />
      </main>
      {/* [2026-11-25, Sr. Fernando] El pie de la marca, no el de Hispaniola: ver PieFod. */}
      <PieFod fiesta={fiesta} />
    </div>
  )
}
