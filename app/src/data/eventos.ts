import { traducible } from '@/lib/i18n'
import { REELS_PRODUCTO } from '@/data/reels-producto'

// Contenido de las 3 LANDINGS de eventos v2 (PLAN-EVENTOS.md) — portado
// VERBATIM de las 3 URLs de la web actual del cliente:
//
//   - /events-party-boat-puntacana.php?lang=en  → party-boat
//   - /weddings.php?lang=en                    → bodas
//   - /mice.php?lang=en                        → empresas
//
// Las landings son CLONES de la ficha de tour (mismo hero, mismo grid de
// fotos, mismas secciones reusables) con un formulario en el widget de la
// derecha (porque los eventos se cotizan, no se reservan). Misma filosofía
// que la ficha: UNA plantilla data-driven para los 3 productos. En Figma
// será UNA página con 3 frames de variante, no 3 diseños.
//
// ⚠️ Copy portado de la web del cliente. NO se inventa nada. Lo que no
// estaba en la web del cliente se OMITE (no se rellena con fotos de otros
// tours, mismo criterio honesto que la galería vacía de Isla Saona).
//
// ⚠️ Fotos: las de las 3 landings se descargan de la web del cliente
// (assets reales, no stock) y se guardan en /public/fotos/ con nombre
// `events-N`, `weddings-N`, `mice-N`. Pendiente confirmar con el cliente
// fotos propias de eventos (PLAN-v3.md §9); mientras tanto, son las
// originales del cliente.

export type FormatoEvento = {
  titulo: string
  texto: string
  /** nombre de archivo en /fotos (sin extensión) */
  foto: string
  fotoAlt: string
}

export type BeneficioEvento = { titulo: string; texto: string }

export type PaqueteEvento = {
  /** id estable, kebab-case. Se usa en `?dev-paquete=I` para
   *  pre-seleccionar un paquete en el form (Figma frame). */
  id: string
  nombre: string
  /** [v2 2026-07-28] Etiqueta corta para el segmented del widget de reserva
   *  online (evento/calculadora-evento.tsx): ahí cada pestaña mide ~85px y
   *  «Hispaniola Premium Package» —el nombre que tenía el ancla hasta el
   *  2026-08-24— no cabía ni a 12px. El nombre completo se sigue leyendo
   *  entero en la card de preview justo debajo y en el bloque de paquetes de
   *  la página, así que la abreviatura nunca aparece sola.
   *  ⚠️ Con los nombres nuevos (Starfish/Breeze/Tide) el campo casi repite el
   *  `nombre`, y aun así SE CONSERVA: es lo que evita que el próximo nombre
   *  largo del cliente vuelva a romper el widget, y en el traspaso a Figma es
   *  una propiedad del componente. El único que sigue abreviando de verdad es
   *  el Premium («Premium (Turtle) Package» → «Premium»). */
  nombreCorto: string
  /** ej: "US$ 660.00" — "Starting at" según la web del cliente */
  precio: string
  /** ej: "1-12 Person" o "1-120 personas" */
  capacidad: string
  /** ej: "2 stops" o "4 hours" — metadata corta del paquete */
  meta: string
  /** nombre de archivo en /fotos (sin extensión) — foto del plato
   *  representativo del paquete. `null` = sin foto (mismo trato que
   *  la galería vacía de Isla Saona). */
  foto: string | null
  fotoAlt: string
  /** items del paquete con check. Mismo shape que BeneficioEvento
   *  para reusar el lenguaje visual de IncluyeEvento. */
  items: BeneficioEvento[]
  /** extra de precio, ej: "US$ 99.00 per extra person" — texto libre
   *  bajo los items. null = no aplica. */
  extraPrecio?: string
  /** [v2 2026-07-27] Los mismos precios que `precio`/`extraPrecio`, pero como
   *  NÚMEROS, para poder calcular. Los de texto se quedan porque son el
   *  formato exacto de la web del cliente y se pintan tal cual en la card.
   *  null = paquete sin precio publicado (no reservable online).
   *
   *  ⚠️ MODELO MARGINAL: base fija hasta `incluyeHasta` personas, y a partir
   *  de ahí `porPersonaExtra` por cabeza. Es el ÚNICO producto que funciona
   *  así — los tours usan sustitución de tramo (ver lib/tarifas.ts). */
  precioBase?: number | null
  incluyeHasta?: number
  porPersonaExtra?: number | null
  /** badge de destacar: null = ninguno, "premium" = "Most complete" o
   *  similar. La card se pinta con un acento si está presente. */
  destacado?: 'premium' | null
  /** [2026-11-12, Fernando vía Marketing: «paquetes de canapés»] La otra forma
   *  de comer el paquete: en vez del almuerzo, canapés pasados en bandeja.
   *  Ver `BocadosPaquete` y `CANAPES` más abajo. Opcional: hoy solo lo pinta
   *  /food-and-bar; /events lo puede leer el día que se decida. */
  bocados?: BocadosPaquete
}

/** [2026-11-12] Los canapés de cada paquete (DISTRIBUCION CANAPES.docx).
 *  ⚠️ VALOR POR DEFECTO, pendiente de Fernando: los canapés son una
 *  ALTERNATIVA al almuerzo del paquete («or bites», como en la web de
 *  Hispaniola Party Boat) y NO cambian el precio. Si resulta que son un extra
 *  con precio propio, se cambia aquí y en los textos de `CANAPES_TEXTOS`. */
export type BocadosPaquete = {
  /** El nivel de canapés: «Standard», «Premium», «VIP». `null` = el paquete
   *  no lleva canapés (el Starfish, «Basic» en el documento del cliente). */
  nivel: string | null
  /** Variedades de la familia Classic («Basic» en el documento). */
  classic: number
  /** Variedades de la familia Premium. */
  premium: number
}

/** [v2 2026-07-27] Total de un paquete de evento — MODELO MARGINAL:
 *  base fija hasta `incluyeHasta` + tanto por cada persona a partir de ahí.
 *
 *  Ej. real (Hispaniola Premium): 12 personas = US$ 1.188; 13 = 1.188 + 99.
 *
 *  ⚠️ NO es el mismo motor que los tours. Charter y Saona usan SUSTITUCIÓN de
 *  tramo (el tramo que contiene al total se aplica entero) — está en
 *  lib/tarifas.ts. Son dos modelos y el sitio necesita los dos; mezclarlos
 *  cobra mal. Ver docs/proceso/correcciones-v2-cliente/TARIFARIO-WEB-ORIGINAL.md.
 *
 *  Devuelve null si el paquete no tiene precio publicado. */
/** [v3 2026-08-06, WEBSITE-EVENTOS pag. 5 + PowerPoint slide 79] A partir de
 *  14 invitados, en BODAS los novios no pagan.
 *
 *  El copy aprobado: «Complimentary Bride & Groom with groups of 14 guests or
 *  more». Y la reunion fijo como se lee en pantalla: el contador cuenta
 *  INVITADOS TOTALES —«coges 12 y te dice 12 mas los dos novios»— y son los
 *  dos ultimos los que salen gratis.
 *
 *  ⚠️ EL BORDE: con 13 invitados pagan los 13. El perk arranca en 14, tal como
 *  lo escribe el cliente, y por eso la UI lo dice — un salto de precio hacia
 *  ABAJO al pasar de 13 a 14 parece un error si no se explica (con 13 pagan
 *  13; con 14, tambien 12). Confirmar el borde con el cliente (plan 06, duda 3).
 *
 *  Vive aqui y no en la calculadora porque el funnel, el resumen y el widget
 *  tienen que cobrar lo mismo: una sola funcion, un solo precio. */
export const NOVIOS_GRATIS_DESDE = 14

export function personasQuePagan(personas: number, slug?: FichaEvento['slug']): number {
  if (slug !== 'weddings' || personas < NOVIOS_GRATIS_DESDE) return personas
  return personas - 2
}

export function totalPaqueteEvento(
  p: PaqueteEvento,
  personas: number,
  slug?: FichaEvento['slug'],
): number | null {
  if (p.precioBase === null || p.precioBase === undefined) return null
  const pagan = personasQuePagan(personas, slug)
  const incluidas = p.incluyeHasta ?? 12
  const extras = Math.max(0, pagan - incluidas)
  return p.precioBase + extras * (p.porPersonaExtra ?? 0)
}

export type StatEvento = { valor: string; label: string }

export type PreguntaEvento = { p: string; r: string }

export type FichaEvento = {
  /** slug de la ruta: /eventos/:slug */
  slug: 'party-boat' | 'weddings' | 'corporate'
  /** último tramo de la migaja: Inicio / Eventos / {nombre} */
  nombre: string
  eyebrow: string
  titulo: string
  sub: string
  /** chips de confianza del hero (mismo lenguaje que la ficha de tour) */
  chips: string[]
  /** null = no tiene quote sobre la foto principal del mosaico */
  quotePrincipal?: string
  /** [v3 2026-08-06, WEBSITE-EVENTOS pag. 5 + slide 79] Ventajas exclusivas
   *  de esta landing, destacadas junto al widget. Hoy solo bodas: los novios
   *  gratis desde 14 invitados y el brindis de champagne. El cliente los
   *  escribe con emoji, y el emoji se conserva — es como los presenta y en
   *  una banda pequeña funciona mejor que un icono de libreria. */
  perks?: { icono: string; texto: string }[]
  /** [v3 2026-08-06, PowerPoint slide 80] Banda de barco insignia: foto + 3
   *  datos duros. Hoy solo corporativo, con el Karaya — el cliente pidio una
   *  seccion propia para el («catamaran mas grande del Caribe, +200
   *  personas, cocina a bordo») porque es su argumento MICE y estaba enterrado
   *  en un parrafo. */
  barcoInsignia?: {
    nombre: string
    titulo: string
    texto: string
    datos: string[]
    foto: string
    fotoAlt: string
  }
  /** null = no tiene stats (solo empresas tiene) */
  stats?: StatEvento[]
  /** descripcionLarga en párrafos (mismo shape que FichaTour) */
  descripcionLarga: string[]
  /** lista de tipos de evento que aparecen en el select del widget */
  tiposEvento: string[]
  /** index del tipo preseleccionado — solo bodas/empresas tienen uno fijo.
   *  party-boat: -1 (el usuario elige). */
  tipoFijo: number
  /** titulo + cards de "Qué ofrecemos" — ej: Ceremonia/Welcome/Despedida */
  formatosTitulo: string
  formatos: FormatoEvento[]
  /** titulo + cards de "Qué incluye" */
  incluyeTitulo: string
  incluye: BeneficioEvento[]
  /** null/undefined = el evento no tiene paquetes. Presente en party-boat
   *  y en BODAS: las dos landings de la web del cliente venden LOS MISMOS
   *  4 paquetes a LOS MISMOS precios (TARIFARIO-WEB-ORIGINAL.md §3), así
   *  que `items` apunta al mismo array compartido (`PAQUETES_COMIDA`) y
   *  lo único propio de cada landing es el `titulo`/`intro`.
   *  [2026-08-24] MICE TAMBIÉN LOS ENSEÑA, pero solo como escaparate —
   *  ver `soloEscaparate`. */
  paquetes?: {
    titulo: string
    /** copy introductorio bajo el titulo */
    intro: string
    items: PaqueteEvento[]
    /** nota al pie del bloque de paquetes (ej: "Lobster puede no estar
     *  disponible de marzo a junio") */
    nota?: string
    /** [2026-08-24] EL BLOQUE SE PINTA, PERO NO SE PUEDE RESERVAR AQUÍ.
     *
     *  Hasta hoy `paquetes` era un interruptor único que encendía TRES cosas a
     *  la vez: el bloque de la columna izquierda, la calculadora de reserva
     *  online con depósito del 25% y el plegado del formulario de cotización.
     *  El cliente pidió para MICE «los paquetes» (UPDATES 08/22, pág. 6), no
     *  que los eventos corporativos pasen a reservarse online, así que el
     *  interruptor se parte en dos.
     *
     *  Con `soloEscaparate` la landing enseña los 4 paquetes y deja intacto su
     *  camino de conversión: el formulario sigue desplegado y la barra móvil
     *  sigue prometiendo cotización, no reserva. Es lo correcto por dos
     *  razones, y conviene que consten: (1) «Book this package» es hoy un
     *  EnlacePrototipo que no lleva a ningún funnel, así que en corporate
     *  habría sido un CTA muerto tapando al único que funciona; (2) un
     *  incentivo de 300 pax en convoy multi-barco no tiene —ni puede tener—
     *  tarifa cerrada, que era el argumento de Samuel del 2026-07-28. */
    soloEscaparate?: boolean
  }

  /** [2026-10-08] La barra. Va aparte de `paquetes` porque es la SEGUNDA
   *  eleccion del cliente —el tarifario del cliente las numera «01 Choose
   *  your food» y «02 Choose your bar»— y su precio es POR PERSONA, no por
   *  grupo. Comparte el mismo array en las tres landings (`BARRAS_EVENTO`),
   *  igual que los paquetes de comida. */
  barras?: {
    titulo: string
    intro: string
    items: BarraEvento[]
  }
  /** foto principal del mosaico (la portada) */
  foto: string
  fotoAlt: string
  /** TODAS las fotos de la galería en /fotos (sin extensión). La `foto`
   *  va primera en el mosaico + lightbox. */
  galeria: string[]
  /** [v2 2026-07-28, pedido de Samuel: «en los eventos también debe estar el
   *  video vertical al lado del grid de imágenes»] Ruta del video en /video.
   *  Mismo campo y mismo papel que `videoGaleria` en FichaTour: la columna
   *  9:16 a la izquierda del mosaico (internas/galeria-mosaico.tsx). null =
   *  mosaico solo de fotos.
   *  ⚠️ [placeholder-v2] Los 3 apuntan al video de marca hasta que el cliente
   *  grabe uno por ocasión (una boda no se vende con el mismo clip que un
   *  party boat) — misma deuda que ya arrastran los 4 tours. */
  videoGaleria: string | null
  /** [2026-11-04, Sr. Fernando, MARKETING WEB: el vídeo «Party Boat» va «en
   *  eventos… en la galería principal»] Clip corto y mudo para la columna y el
   *  mini reproductor; el completo se pide al pulsar. Ver el mismo campo en
   *  data/tours.ts. */
  videoGaleriaCartel?: { src: string; poster: string }
  /** [2026-11-19, Sr. Fernando, Gerencia] Hasta 5 reels verticales que van
   *  ARRIBA de la galería de fotos (que pasa a compacta). `cartel` = clip corto
   *  mudo para el bucle; `src` = el reel completo con sonido. Ver `reels` en
   *  galeria-mosaico.tsx. */
  reels?: { src: string; poster: string; cartel?: string }[]
  /** [2026-11-17, MARKETING WEB / Sr. Fernando] SEGUNDO vídeo de la galería, la
   *  columna 9:16 que va a la DERECHA de `videoGaleria`. Pedido: en bodas y
   *  party boat, al lado del vídeo que ya hay, poner el vídeo de los botes
   *  privados (el mismo de /tours/private-charter). Sin esto, la ficha enseña
   *  un solo vídeo, como siempre. Su cartel/poster, en `videoGaleriaCartel2`. */
  videoGaleria2?: string | null
  videoGaleriaCartel2?: { src: string; poster: string }
  /** [2026-08-21, pedido de Samuel] LAS FOTOS DEL MENU, que son la mini
   *  galería de la primera celda del mosaico. Antes se DERIVABAN de las fotos
   *  de los paquetes, que son bodegones de plato sobre blanco; ahora salen de
   *  la subcarpeta COMIDA que entregó el cliente para cada evento, que es
   *  comida servida a bordo. Samuel: «esas imágenes que hay actualmente de
   *  comida las vas a quitar y vas a poner solamente las que están en esta
   *  subcarpeta». */
  fotosMenu: string[]
  /** [2026-08-21, pedido de Samuel] EL VIDEO DEL PROPIO EVENTO, 16:9. No va en
   *  la columna vertical —esa queda reservada para el clip de alguien
   *  explicando cómo reservar, que el cliente aún no ha grabado— sino como una
   *  CELDA MAS de la rejilla: «el vídeo siempre tiene que salir en el grid, no
   *  puede estar oculto de último». Desde ahí abre la galería en su
   *  diapositiva 0, así que también se llega a él pasando fotos. */
  videoProducto: { src: string; poster: string } | null
  /** faq del acordeón */
  faq: PreguntaEvento[]
  /** meta que se muestra en la página de gracias ("Pronto nos pondremos
   *  en contacto en menos de 24 h") */
  cierreMeta: string
  /** título H2 de la banda-cta navy del cierre de la landing
   *  (cierre-evento.tsx). Si la banda quiere un claim distinto del H1
   *  de la landing (ej: "Hablemos de vuestra boda" en lugar de
   *  "Vuestra boda, en el mar"), va aquí. */
  cierreTitulo: string
  /** texto del botón principal de la banda-cta del cierre. Suele ser
   *  el mismo que `ctaPrincipal` del widget, pero se separa por si en
   *  el futuro la banda quiere un copy distinto (ej: "Empezar"). */
  cierreCta: string
  /** muestra el botón secundario de WhatsApp en la banda-cta. Solo
   *  bodas lo lleva — el cliente bodas suele preferir escribir por
   *  WhatsApp antes que rellenar un formulario (el party boat y los
   *  eventos corporativos prefieren el formulario). */
  cierreWhatsapp: boolean
  /** CTA principal del widget ("Pedir cotización de boda") */
  ctaPrincipal: string
  /** CTA secundario opcional del widget (ej: "Dossier corporativo PDF") */
  ctaSecundaria?: string
  /** [v2 2026-07-28] Copy de la línea tras la que se PLIEGA el formulario
   *  de cotización — solo se ve en las landings con paquetes (party boat,
   *  bodas), donde el widget lleva arriba la reserva online y el
   *  formulario queda para lo que no cabe en un paquete. Es copy por
   *  ocasión: en party boat el caso a cotizar es «no encaja en un
   *  paquete»; en una boda, la ceremonia y el montaje. Ver
   *  components/evento/widget-evento.tsx. */
  cotizacionPlegada?: { titulo: string; sub: string }
}

// ────────────────────────────────────────────────────────────────────
// LOS 4 PAQUETES DE COMIDA — compartidos por party boat y bodas
// ────────────────────────────────────────────────────────────────────
//
// `events-party-boat-puntacana.php` y `weddings.php` publican EXACTAMENTE
// los mismos 4 paquetes con los mismos precios y los mismos menús
// (verificado en docs/proceso/correcciones-v2-cliente/TARIFARIO-WEB-ORIGINAL.md §3, y
// así lo pedía ya el plan 03-eventos.md: «un solo array de paquetes
// consumido por las dos landings»). La ÚNICA diferencia entre las dos
// ocasiones es que bodas suma «Champagne toast» a los incluidos comunes
// — y eso vive en el `incluye` de bodas, no en los paquetes.
//
// Por eso es UN array y no dos copias: un cambio de precio del cliente se
// edita en un sitio. Dos copias se desincronizan el día que suba el
// Premium y alguien actualice solo party boat.
//
// Los items de cada paquete vienen de la web del cliente con el mismo
// patrón "1p/p" cuando aplica.
//
// ⚠️ [2026-08-24, UPDATES 08/22 del cliente, pág. 6] LOS CUATRO SE RENOMBRAN,
// a un set marino: Classic → Starfish, Signature → Breeze, Grand → Tide, e
// «Hispaniola Premium Package» → «Premium (Turtle) Package».
//
// Los tres primeros los escribió a secas («Classic → Starfish») y el cuarto
// con el patrón entero («Premium → Será Premium (Turtle) Package»). Se les
// pone «Package» a los cuatro por decisión de Samuel: mezclar «Starfish» con
// «Premium (Turtle) Package» en el mismo segmented se lee como un descuido de
// maquetación, no como una decisión. Y el ancla CONSERVA la palabra «Premium»
// porque es con la que se vende: es el badge «Most complete», el único de 4
// horas y el que cita el copy aprobado de bodas.
//
// ⚠️ LOS `id` NO SE TOCAN (premium, package-i, package-ii, package-iii). Son
// la clave del estado, del deep-link `?dev-paquete=` y de lo que se guarda en
// localStorage: cambiarlos rompería enlaces y cotizaciones ya guardadas, y no
// se ve en pantalla. Lo que el visitante lee es `nombre`; el `id` es plomería.
export type BarraEvento = {
  /** id estable, kebab-case. */
  id: string
  nombre: string
  /** Lo que cuesta ADEMÁS del paquete de comida: "Included" o "+US$ 15". */
  precio: string
  /** [2026-11-25] El mismo precio, como NÚMERO: lo que suma por invitado
   *  sobre el paquete (0 en la incluida). Lo usa la calculadora de Fiesta on
   *  Deck; la lógica de precio no lee el texto visible (CLAUDE.md, 2026-08-18). */
  extraPorPersona: number
  /** La unidad del precio, siempre por cabeza. Va debajo y pequeño: el
   *  número solo se leería como el precio de la barra entera. */
  precioNota: string
  /** Qué se sirve, en una frase. No es una lista con checks a propósito: son
   *  marcas y cócteles, y una lista de doce bullets no se compara mejor. */
  texto: string
  /** El que la casa quiere vender, con su badge. Mismo trato que
   *  `destacado` en PaqueteEvento. */
  destacado?: boolean  /** [2026-11-19, Sr. Fernando, Gerencia: «Open Bar: quiero que aparezca en
   *  primer lugar… incluir las fotografías que hemos enviado y detallar
   *  exactamente qué bebidas incluye cada paquete»] La foto de las botellas y
   *  vasos de ESA barra (las tres que mandó: Caribe, Caribbean plus,
   *  Signature) y el detalle, con la misma estructura que la web de Party Boat
   *  que puso de modelo: botellas, lo demás de la barra y los cócteles. */
  foto: string
  fotoAlt: string
  botellas: string[]
  tambien: string[]
  cocteles: string[]
  /** El trago de bienvenida (solo Signature: «mimosa bienvenida»). */
  bienvenida?: string
}

// LA BARRA, QUE ES LA OTRA MITAD DE LA DECISIÓN.
//
// [2026-10-08, Derick, con la captura del tarifario del cliente: «esta
// información debe de agregarse en la sección EVENTS»]
//
// Hasta hoy la web solo publicaba la comida: los cuatro paquetes con su
// precio, y de beber un «national open bar» suelto en la lista de «qué
// incluye». Pero el cliente vende DOS cosas —«01 Choose your food» y «02
// Choose your bar»— y el precio de la barra es por persona, no por grupo: en
// un party boat de 30 personas, subir a Signature son 900 dólares. Esconder
// eso hasta la cotización es la clase de sorpresa que tumba una venta.
//
// Los precios son SUMAS sobre el paquete, no totales: «Included», «+US$ 15»,
// «+US$ 30». Por eso el campo se llama `precio` pero se escribe con el signo
// delante, igual que `extraPrecio` en los paquetes.
export const BARRAS_EVENTO: BarraEvento[] = [
  {
    id: 'caribbean',
    nombre: 'Caribbean',
    precio: 'Included',
    extraPorPersona: 0,
    precioNota: 'per person',
    texto:
      'Dominican rum, vodka, tequila, whisky and Presidente beer. Cuba Libre, '
      + 'Screwdriver, Whisky & Coke and Tequila Sunrise, poured all day.',
    // [2026-11-19, Sr. Fernando] Lista literal suya («Caribe»), sin los
    // tamaños de botella: la web de Party Boat, su modelo, tampoco los pone.
    foto: 'barra-caribbean',
    fotoAlt: 'The Caribbean open bar: Barceló Dorado, Afterworks, Agavita, Passport and Presidente, with its cocktails',
    botellas: ['Barceló Dorado Rum', 'Afterworks Vodka', 'Agavita Blanco Tequila', 'Passport Whisky'],
    tambien: ['Presidente beer', 'Coca-Cola', 'Sprite / 7Up', 'Orange or pineapple juice', 'Water'],
    cocteles: ['Cuba Libre', 'Screwdriver', 'Whisky & Coke', 'Tequila Sunrise'],
  },
  {
    id: 'caribbean-plus',
    nombre: 'Caribbean Plus / Premium',
    precio: '+US$ 15',
    extraPorPersona: 15,
    precioNota: 'per person',
    texto:
      'Everything in Caribbean, with white wine and five cocktails: Mojito, '
      + 'Piña Colada, Margarita, Tequila Sunrise and the house Hispaniola '
      + 'Tropical Punch.',
    // [2026-11-19, Sr. Fernando] «Caribbean plus», literal.
    foto: 'barra-caribbean-plus',
    fotoAlt: 'The Caribbean Plus open bar: Barceló Gran Añejo, Afterworks, Agavita, Passport, white wine and Presidente, with its cocktails',
    botellas: ['Barceló Gran Añejo Rum', 'Afterworks Vodka', 'Agavita Blanco Tequila', 'Passport Whisky'],
    tambien: ['Presidente beer', 'White wine'],
    cocteles: ['Mojito', 'Piña Colada', 'Margarita', 'Tequila Sunrise', 'Hispaniola Tropical Punch'],
  },
  {
    id: 'signature',
    nombre: 'Signature',
    precio: '+US$ 30',
    extraPorPersona: 30,
    precioNota: 'per person',
    texto:
      'Brugal Extra Viejo, Absolut, José Cuervo and Johnnie Walker. Red and '
      + 'white wine, prosecco, and a Caribbean Mimosa the moment you step on '
      + 'board.',
    destacado: true,
    // [2026-11-19, Sr. Fernando] «Signature Open Bar», literal: «y mantenemos
    // los 4–5 cócteles anteriores» = los cinco de Caribbean Plus.
    foto: 'barra-signature',
    fotoAlt: 'The Signature open bar: Brugal Extra Viejo, Absolut, José Cuervo, Johnnie Walker Red, wines, prosecco and Presidente',
    botellas: ['Brugal Extra Viejo Rum', 'Absolut Vodka', 'José Cuervo Tequila', 'Johnnie Walker Red Label Whisky'],
    tambien: ['Presidente beer', 'White wine', 'Red wine', 'Prosecco'],
    cocteles: ['Mojito', 'Piña Colada', 'Margarita', 'Tequila Sunrise', 'Hispaniola Tropical Punch'],
    bienvenida: 'A Caribbean Mimosa the moment you step on board',
  },
]

export const PAQUETES_COMIDA: PaqueteEvento[] = [
  {
    id: 'premium',
    nombre: 'Premium (Turtle) Package',
    nombreCorto: 'Premium',
    precio: 'US$ 1,188.00',
    precioBase: 1188,
    incluyeHasta: 12,
    porPersonaExtra: 99,
    capacidad: '1-12 guests',
    meta: '4 hours on board',
    foto: 'paquete-premium',
    fotoAlt: 'Premium (Turtle) Package: lobster, skewers and fries on a white plate',
    items: [
      // [2026-11-24, Sr. Fernando en Gerencia: «que todos los paquetes incluyan
      // Snacks, Fruit Skewer y Mini Croissant» y «elimina la salchicha de las
      // opciones donde aparezca»] La base común va PRIMERO en los cuatro, y el
      // Hot Dog sale de Starfish y Breeze. ⚠️ Las fotos de Starfish y Breeze
      // (paquete-i, paquete-ii) aún enseñan el hot dog: falta foto nueva.
      { titulo: 'Snacks', texto: '' },
      { titulo: 'Fruit Skewer', texto: '1p/p' },
      { titulo: 'Mini Croissant', texto: '1p/p' },
      { titulo: 'Chicken Skewer', texto: '1p/p' },
      { titulo: 'Beef Skewer', texto: '1p/p' },
      { titulo: 'Shrimp Skewer', texto: '1p/p' },
      { titulo: 'Shrimp Tempura', texto: '1 p/p' },
      { titulo: 'Fish Sticks', texto: '' },
      { titulo: 'French Fries', texto: '' },
      { titulo: 'Lobster', texto: '' },
    ],
    extraPrecio: 'US$ 99.00 per extra guest',
    destacado: 'premium',
    // [2026-11-12] VIP = 6 variedades: 2 Classic + 4 Premium.
    bocados: { nivel: 'VIP', classic: 2, premium: 4 },
  },
  {
    id: 'package-i',
    // [v3 2026-08-06, PowerPoint slide 82: «cambiar estos asteriscos»]
    // Los «#I/#II/#III» se van. En la reunion quedo claro que NO tienen nombre
    // real («un circuito o algo asi, esteticamente mas bonito»), asi que los
    // nombres se DERIVAN del contenido de cada paquete y no se inventan
    // atributos: Classic es el base (hot dog, 3 h), Signature el intermedio
    // (suma brochetas de pollo y res) y Grand el mayor de los tres de 3 h
    // (suma camaron, tempura y fish sticks). Premium se queda como esta: ya
    // es el ancla y el unico de 4 horas.
    // ⚠️ PENDIENTE DE OK DEL CLIENTE (plan 06 §4, duda 2). Hasta que conteste
    // son etiquetas de marketing, no datos — si dice que no, se cambian aqui
    // y no hay que tocar nada mas.
    nombre: 'Starfish Package',
    nombreCorto: 'Starfish',
    precio: 'US$ 660.00',
    precioBase: 660,
    incluyeHasta: 12,
    porPersonaExtra: 55,
    capacidad: '1-12 guests',
    meta: '3 hours on board · 2 stops',
    foto: 'paquete-i',
    fotoAlt: 'Party boat Starfish Package',
    items: [
      { titulo: 'Snacks', texto: '' },
      { titulo: 'Fruit Skewer', texto: '1p/p' },
      { titulo: 'Mini Croissant', texto: '1p/p' },
    ],
    // [2026-11-12] «Basic» en el documento del cliente: sin canapés.
    bocados: { nivel: null, classic: 0, premium: 0 },
    // Las "Vegetarian Substitutions" del cliente son reemplazos, no items
    // extra — el plato de cada comensal es O el hot dog O el vegetariano.
    // Por ahora el form los lleva como items; si quieres separarlos, dime
    // y abro un sub-campo.
    extraPrecio: 'US$ 55.00 per extra guest',
  },
  {
    id: 'package-ii',
    nombre: 'Breeze Package',
    nombreCorto: 'Breeze',
    precio: 'US$ 780.00',
    precioBase: 780,
    incluyeHasta: 12,
    porPersonaExtra: 65,
    capacidad: '1-12 guests',
    meta: '3 hours on board · 2 stops',
    foto: 'paquete-ii',
    fotoAlt: 'Party boat Breeze Package',
    items: [
      { titulo: 'Snacks', texto: '' },
      { titulo: 'Fruit Skewer', texto: '1p/p' },
      { titulo: 'Mini Croissant', texto: '1p/p' },
      { titulo: 'Chicken Skewer', texto: '1p/p' },
      { titulo: 'Beef Skewer', texto: '1p/p' },
      { titulo: 'French Fries', texto: '' },
    ],
    extraPrecio: 'US$ 65.00 per extra guest',
    // [2026-11-12] Standard = 2 variedades Classic.
    // ⚠️ VALOR POR DEFECTO: el documento del cliente dice «2» en el texto y
    // «3» en el total de su tabla comparativa (2 + 0). Se toma 2, pendiente
    // de que Fernando lo confirme.
    bocados: { nivel: 'Standard', classic: 2, premium: 0 },
  },
  {
    id: 'package-iii',
    nombre: 'Tide Package',
    nombreCorto: 'Tide',
    precio: 'US$ 900.00',
    precioBase: 900,
    incluyeHasta: 12,
    porPersonaExtra: 75,
    capacidad: '1-12 guests',
    meta: '3 hours on board · 2 stops',
    foto: 'paquete-iii',
    fotoAlt: 'Party boat Tide Package',
    items: [
      { titulo: 'Snacks', texto: '' },
      { titulo: 'Fruit Skewer', texto: '1p/p' },
      { titulo: 'Mini Croissant', texto: '1p/p' },
      { titulo: 'Chicken Skewer', texto: '1p/p' },
      { titulo: 'Beef Skewer', texto: '1p/p' },
      { titulo: 'Shrimp Skewer', texto: '1p/p' },
      { titulo: 'Shrimp Tempura', texto: '1 p/p' },
      { titulo: 'Fish Sticks', texto: '' },
      { titulo: 'French Fries', texto: '' },
    ],
    extraPrecio: 'US$ 75.00 per extra guest',
    // [2026-11-12] Premium = 4 variedades: 2 Classic + 2 Premium.
    bocados: { nivel: 'Premium', classic: 2, premium: 2 },
  },
]

/** Nota al pie del bloque de paquetes — verbatim del original, y también
 *  compartida: los descuentos, el aviso de langosta y la regla de las
 *  sustituciones vegetarianas son del tarifario, no de la ocasión. */
// [2026-10-21] Exportada: /food-and-bar la pone bajo sus cuatro paquetes.
export const NOTA_PAQUETES =
  '*“Starting At Rates” with the applicable discounts: up to 5% returning guest · 5% booking 30+ days ahead · 5% cash payment. Lobster may not be available from March to June (it is replaced with wild prawn). Vegetarian options apply ONLY to their own package and cannot be swapped with other packages.'

// ────────────────────────────────────────────────────────────────────
// CANAPÉS («BITES») — 2026-11-12, encargo de Fernando (grupo MARKETING WEB)
// ────────────────────────────────────────────────────────────────────
//
// Fuente: «Seleccion CANAPES.docx» (las 28 variedades, nombres LITERALES) y
// «DISTRIBUCION CANAPES.docx» (cuántas lleva cada paquete y las condiciones).
// Referencia visual: el bloque de menús de hispaniolapartyboat.com/food-and-bar
// (cada paquete con su «or bites»).
//
// VALORES POR DEFECTO de Samuel mientras Fernando contesta (todos aquí, en
// datos, para cambiarlos sin tocar componentes):
//   1. Los canapés son una ALTERNATIVA al almuerzo, sin cambiar precios.
//   2. Las familias se llaman Classic y Premium (el documento dice «Basic»;
//      Party Boat dice «Classic»), y los niveles Standard / Premium / VIP.
//   3. Una foto por familia, solo reales del cliente; si no hay, hueco.
//   4. Standard = 2 variedades Classic.
//   5. Solo se pinta en /food-and-bar (estos datos sirven luego a /events).
//   6. La cabecera adapta la de Party Boat — ⚠️ PENDIENTE DE MARKETING.

/** [2026-11-12] El paquete «Premium (Turtle)» choca con el nivel de canapés
 *  «Premium», que es el del Tide. Party Boat lo llama «Turtle» a secas. NO se
 *  renombra en esta rama (decisión de Samuel): queda preparado. Con `true`,
 *  /food-and-bar lo pinta como `NOMBRE_TURTLE`. Para cambiarlo en TODA la web
 *  (/events, landings, widget) hay que cambiar el `nombre` del paquete
 *  `premium` en PAQUETES_COMIDA, no este interruptor. */
export const USAR_NOMBRE_TURTLE = false
export const NOMBRE_TURTLE = 'Turtle Package'

/** El nombre que se enseña de un paquete de comida (ver USAR_NOMBRE_TURTLE). */
export const nombrePaqueteComida = (p: PaqueteEvento) =>
  USAR_NOMBRE_TURTLE && p.id === 'premium' ? NOMBRE_TURTLE : p.nombre

/** [2026-11-12, 2ª vuelta] El nombre CORTO en la sección de canapés (botón,
 *  «Included in…»). El del paquete ancla es «Premium», que
 *  aquí se confundiría con la familia Premium de canapés: se dice «Turtle»,
 *  que es la otra mitad de su nombre («Premium (Turtle) Package») y como lo
 *  llama Party Boat. El título de la tarjeta no cambia. */
export const cortoPaqueteComida = (p: PaqueteEvento) => (p.id === 'premium' ? 'Turtle' : p.nombreCorto)

export type FamiliaCanapes = {
  /** id estable, kebab-case. */
  id: 'hot-classic' | 'cold-classic' | 'hot-premium' | 'cold-premium'
  /** «Hot Classic»… — lo que se lee. */
  nombre: string
  familia: 'classic' | 'premium'
  /** Ruta de la foto en /public, sin extensión. `null` = no hay foto real
   *  del cliente: se pinta un hueco de diseño, NUNCA stock ni IA. */
  foto: string | null
  fotoAlt: string
  /** Los canapés, con el nombre literal del documento del cliente. */
  items: string[]
}

// Fotos (2026-11-12): todas de «FOTO PARA NUEVA WEB 2026/EVENTS/*/COMIDA», las
// del propio cliente, recortadas a 4:3:
//   · hot-classic  → IMG_8511 (bandeja de croquetas en el chafing)
//   · cold-classic → IMG_8507 (brochetas de fruta)
//   · cold-premium → CATAMARAN CELENA NOEL_-98 (bandeja de sushi a bordo)
//   · hot-premium  → [2026-11-12, 2ª vuelta, Samuel: «puedes usar fotos de
//     canapés de la web de Party Boat»] Mofonguito de plátano con camarón, de
//     hispaniolapartyboat.com (archivo «bite-premium-hot-mofonguito-shrimp»,
//     mismo grupo y mismo catering). Es el «Plantain Mofonguito with Shrimp»
//     de la carta, no una foto genérica.
export const CANAPES: FamiliaCanapes[] = [
  {
    id: 'hot-classic',
    nombre: 'Hot Classic',
    familia: 'classic',
    foto: '/fotos/comida-bar/canape-hot-classic',
    fotoAlt: 'A tray of golden croquettes served on board',
    items: [
      'Cochinita Pibil Quesadilla',
      'Mini Plantain Chicken Basket',
      'Chicken Croquette',
      'Chicken Teriyaki Skewer',
      'Chicken Fingers',
      'Carrot Quipe',
      'Broccoli Quipe',
    ],
  },
  {
    id: 'cold-classic',
    nombre: 'Cold Classic',
    familia: 'classic',
    foto: '/fotos/comida-bar/canape-cold-classic',
    fotoAlt: 'Fresh fruit skewers lined up on a tray',
    items: [
      'Fruit Skewer',
      'Spanish Potato Tortilla',
      'Italian Bruschetta',
      'Quinoa Mini Salad with Chicken',
      'Dominican Quipes',
      'Croissant with Serrano Ham',
      'Chicharrón Ceviche',
    ],
  },
  {
    id: 'hot-premium',
    nombre: 'Hot Premium',
    familia: 'premium',
    foto: '/fotos/comida-bar/canape-hot-premium',
    fotoAlt: 'Plantain mofonguitos topped with shrimp and parsley',
    items: [
      'Plantain Mofonguito with Shrimp',
      'Fish Fingers',
      'Tempura Shrimp',
      'Mini Angus Burger',
      'Serrano Ham Croquette',
      'Mini Meat Lasagna',
      'Vegetarian Lasagna',
    ],
  },
  {
    id: 'cold-premium',
    nombre: 'Cold Premium',
    familia: 'premium',
    foto: '/fotos/comida-bar/canape-cold-premium',
    fotoAlt: 'A platter of sushi rolls served on board',
    items: [
      'Serrano Ham Montadito',
      'Shrimp Ceviche',
      'Octopus Ceviche',
      'Sushi King Crab Roll',
      'Sushi Alaska Roll',
      'Sushi California Roll',
      'Fish Ceviche',
    ],
  },
]

/** Los textos del bloque. Pasan por t() en el componente (es.ts). */
export const CANAPES_TEXTOS = {
  // ⚠️ PENDIENTE DE MARKETING: cabecera adaptada de la de Party Boat («Four
  // menus. Lunch on board, or bites passed round.» / «Each menu carries its
  // own bite selection. Pick the menu first, then decide how you want to eat
  // it.»), con la bajada que ya tenía esta sección.
  cabecera: {
    titulo: 'Four packages. Lunch on board, or bites passed round.',
    texto:
      'Party boats, weddings and corporate groups choose from four packages, priced for up to 12 guests. Each one comes as a lunch or with its own bite selection: pick the package first, then decide how you want to eat it.',
  },
  tarjeta: {
    oBocados: 'Or bites',
    selecciones: 'selections',
    classic: 'Classic',
    premium: 'Premium',
    sinBocados: 'No bite selections',
    // {paquete} = el nombre corto del primer paquete que sí lleva canapés.
    empiezan: 'Bites start with the {paquete} package.',
    // [2ª vuelta, Samuel: «que se entienda mucho mejor cuáles son las
    // básicas y cuáles las Premium»] Cada fila dice de QUÉ lista sale.
    deVariedades: 'varieties',
    noIncluida: 'Not included',
    // [4ª vuelta, Samuel: Standard/Premium/VIP «chocan con la familia
    // Premium»] De los niveles de Fernando solo se ENSEÑA el VIP (la
    // presentación especial del Turtle): «Premium» junto al Tide se leía como
    // la familia Premium. Los niveles siguen en `bocados.nivel` para /events.
    nivelesVisibles: ['VIP'],
    verCarta: 'See the 28 bites',
    preguntar: 'Ask about {paquete}',
    planear: 'Plan your event',
    // El mensaje que abre WhatsApp. {paquete} = nombre completo.
    whatsapp: 'Hi! I’d like more information about the {paquete} for a private event.',
  },
  // [2026-11-13] Las 3 páginas de evento: bajo la intro aprobada de cada una
  // (que no se toca), una frase común que presenta los canapés.
  evento: {
    intro: 'Every package can also be served as bites instead of lunch: the package sets how many you pick from each family.',
  },
  carta: {
    eyebrow: 'Bites menu',
    titulo: '28 bites, in two families',
    // [4ª vuelta] Una sola frase: el resto lo dicen las cajas de abajo.
    texto: 'Your package sets how many you pick from each family.',
    familias: 'Bite families',
    // Las «condiciones comerciales sugeridas» de DISTRIBUCION CANAPES.docx,
    // tal como las publica Party Boat. ⚠️ El documento las llama «sugeridas»:
    // confirmar con Fernando que ya valen para Hispaniola.
    reglas: [
      'Swap hot for cold inside the same family.',
      'Add extra varieties for a per-person supplement.',
      'The pieces per guest are set with our Events Team.',
    ],
    variedades: 'varieties',
    // {paquetes} = «Breeze, Tide and Turtle», sacado de los datos.
    incluidoEn: 'Included in {paquetes}',
    y: 'and',
    // Qué lleva cada familia, en una línea.
    composicion: '{caliente} + {fria}',
  },
}

// ────────────────────────────────────────────────────────────────────
// 1) PARTY BOAT — /events-party-boat-puntacana.php
// ────────────────────────────────────────────────────────────────────
//
// Copy portado del bloque "Start Description" + la lista de eventos que
// se cubren. El H1 "Events & Celebrations" de la web se reescribe a "Tu
// evento en el Caribe, a bordo" para hablar el mismo idioma de la home
// (el "events & celebrations" genérico del cliente es de catálogo, no
// conversacional). La lista de tipos del select se saca verbatim de la
// sección "LIST OF ALL EVENTS WE CATER TO:".

const PARTY_BOAT: FichaEvento = {
  slug: 'party-boat',
  nombre: 'Events & Party Boats',
  // [v3 2026-08-06, WEBSITE-EVENTOS pags. 1-2] Titulo, subtitulo y parrafos
  // APROBADOS, literales. El cliente da un titulo de dos pisos —«Private
  // Events & Party Boats» / «Celebrate Life's Best Moments at Sea»— asi que el
  // primero va de eyebrow y el segundo de H1: es como lo escribio, y el
  // eyebrow ya existia en esta plantilla.
  eyebrow: 'Private Events & Party Boats',
  titulo: "Celebrate Life's Best Moments at Sea",
  sub: 'Some celebrations deserve more than an ordinary venue. They deserve an unforgettable day on the Caribbean Sea.',
  chips: ['10 to 120 guests', 'Your own route', 'Wi-Fi on board'],
  // Los 5 parrafos APROBADOS sustituyen a los 2 que habia (traduccion nuestra
  // del ingles de su web vieja). No es el mismo texto en otro idioma: el nuevo
  // enumera las ocasiones una a una, describe el dia entero y cierra con un
  // compromiso de servicio.
  descripcionLarga: [
    "Whether you're planning a birthday, wedding, anniversary, family reunion, corporate event, bachelor or bachelorette party, graduation, or simply gathering your favorite people together, we'll help you create memories that will last a lifetime.",
    'At Hispaniola Aquatic Adventures, every private charter is designed around you. Our fleet of catamarans can accommodate groups of all sizes, and our experienced team will take care of every detail so you can relax and enjoy the celebration.',
    'Spend the day cruising the beautiful coastline of Punta Cana, snorkeling, visiting a secluded beach and the famous natural pool, enjoying freshly prepared food, premium drinks, great music, and plenty of time to celebrate with your family and friends.',
    "From the moment you contact us until the last guest steps off the boat, we're committed to making your event effortless, personal, and truly unforgettable.",
    "No matter the occasion, we'll make sure your celebration is one to remember.",
  ],
  // 9 tipos verbatim de la web del cliente + "Otro" para los casos que
  // no encajan. El widget pinta este array como <option>s.
  tiposEvento: [
    'Birthday',
    'Bachelor / Bachelorette',
    'Family reunion',
    'Anniversary',
    'Vow renewal / Pre-post wedding',
    'Proposal',
    'Corporate',
    'Spring break',
    'Graduation',
    'Other',
  ],
  tipoFijo: -1, // party boat: el visitante elige
  formatosTitulo: 'Any occasion, on board',
  formatos: [
    {
      titulo: 'Birthdays',
      texto: 'A party with family and friends, great food and a national open bar.',
      foto: 'guests-dancing-crew-party-boat-deck',
      fotoAlt: 'Guests dancing on deck with the crew aboard a party boat in Punta Cana',
    },
    {
      titulo: 'Bachelor / Bachelorette',
      texto: 'A bachelor or bachelorette party with music, an open bar and Caribbean views.',
      foto: 'floating-bar-guests-natural-pool',
      fotoAlt: 'Guests around a floating bar in the natural pool of Punta Cana',
    },
    {
      titulo: 'Corporate',
      texto: 'Team building, incentive, launch or convention closing.',
      foto: 'event-buffet-catamaran-deck-punta-cana',
      fotoAlt: 'Guests at the buffet on the deck of an event catamaran in Punta Cana',
    },
  ],
  incluyeTitulo: 'What’s Included',
  // 12 ítems verbatim de la sección "All Packages Include" de la web
  // del cliente. La versión v1 de la landing tenía solo 6 (los más
  // "turísticos"); esta v2 suma los 6 que el cliente lista
  // explícitamente: transporte, check-in privado, floating kitchen,
  // fotos submarinas, barra nacional, mamajuana shots, etc. — todo
  // lo que ya está en el precio del party boat.
  incluye: [
    { titulo: 'Transportation', texto: 'Round-trip from your hotel, in an air-conditioned bus.' },
    { titulo: 'Private Check-In Lobby', texto: 'Private reception at our facilities before you set sail.' },
    { titulo: 'Floating Kitchen', texto: 'A floating kitchen for freshly made food on board.' },
    { titulo: 'Snorkeling Equipment', texto: 'Sanitized gear, every size.' },
    // [2026-10-02, cliente vía Rossanna] Las variantes 2 y 3 que mandaron,
    // literales. Los títulos pierden el «(Facebook)»: nombraba la plataforma
    // dos veces en la misma tarjeta, y ya no es esa.
    // [2026-11-19, Sr. Fernando: «en todos los lugares que aparece fotos cambiar por go pro fotos»]
    { titulo: 'GoPro Tour Photos', texto: 'We upload your GoPro tour photos to our online gallery. Free.' },
    { titulo: 'GoPro Underwater Photos', texto: 'From the snorkeling tour, available in our online photo gallery.' },
    { titulo: 'WiFi & AUX port', texto: 'WiFi on board and an AUX port for your music.' },
    { titulo: 'Music & Dance', texto: 'Sound system and a crew with energy.' },
    { titulo: 'National Open Bar', texto: 'National beer, rum, vodka, juices and sodas.' },
    { titulo: 'Mamajuana Shots', texto: 'The classic Dominican drink, in complimentary shots.' },
    { titulo: 'Fruit Skewers', texto: 'Fresh fruit skewers (1p/p).' },
    { titulo: 'Mini Turkey & Cheese Croissant', texto: 'Turkey and cheese appetizer (1p/p).' },
  ],
  // Los 4 paquetes de la sección "All Packages" de la web del cliente —
  // el array compartido con bodas (ver PAQUETES_COMIDA arriba: las dos
  // landings del cliente publican los mismos 4 a los mismos precios).
  // Lo propio de esta landing es el titulo y el intro.
  barras: {
    titulo: 'Choose your bar',
    intro:
      'Every package sails with our Caribbean open bar included. Upgrade it for the whole group if you want wine, cocktails or premium labels on board — the price is per guest, and it is added on top of your food package.',
    items: BARRAS_EVENTO,
  },
  paquetes: {
    titulo: 'Party boat packages',
    // [v3 2026-08-06, WEBSITE-EVENTOS pag. 2] Intro APROBADA, literal.
    intro:
      'Choose from one of our four all-inclusive party boat packages. Each package includes the full onboard experience listed in What’s Included above. The only differences are the menu, tour duration, and price. All meals are freshly prepared and served buffet style on board, giving your guests the freedom to enjoy a delicious meal while taking in the beautiful surroundings. Simply choose the package that best fits your celebration, and your total price will be calculated automatically based on the size of your group.',
    items: PAQUETES_COMIDA,
    nota: NOTA_PAQUETES,
  },
  // Foto de portada (la 1ª del mosaico). Sin quote sobre la foto: el
  // party boat no tiene un review de 5★ "famoso" que destaque.
  // [2026-11-26, Sr. Fernando, Gerencia: «esa fotografía [la miniatura de Google]
  // transmite navegación y piscinas naturales, no una fiesta a bordo… sería más
  // atractiva una con gente bailando, bebidas y ambiente festivo»] Portada nueva:
  // la de la fiesta en cubierta (antes ev-partyboat-4), con nombre descriptivo para
  // Google. Es también la imagen principal que declara la página (og:image y
  // primaryImageOfPage, ver components/seo/meta.tsx).
  foto: 'party-boat-punta-cana',
  fotoAlt: 'Guests dancing and celebrating with champagne on a private party boat catamaran in Punta Cana',
  // 8 fotos de la galería original del cliente. La 1ª (`events-1`) es
  // la portada — el mosaico la pone primera.
  // [2026-08-21] Las 13 fotos de EVENTS/PARTYBOATS, y SOLO esas: las
  // `events-*` de antes salen de aquí (siguen vivas en la home, /fleet y
  // /facilities, que es donde también se usan).
  galeria: [
    'party-boat-punta-cana',
    'large-group-catamaran-party-punta-cana',
    'group-snorkeling-party-boat-punta-cana',
    'champagne-toast-private-party-catamaran',
    'private-party-boat-experience-punta-cana',
    'floating-bar-natural-pool-punta-cana',
    'aerial-party-boat-reef-punta-cana',
    'guests-dancing-caribbean-party-boat',
    'guests-buffet-party-boat-punta-cana',
    'crew-dancing-guests-party-boat-punta-cana',
    'party-boat-deck-decorations-punta-cana',
    'snorkelers-coral-reef-bavaro',
    'sea-turtles-shallow-water-punta-cana',
  ],
  fotosMenu: [
    'grilled-lobster-fish-octopus-platter-catamaran',
    'seafood-platter-catamaran-deck-sea-view',
    'lobster-fish-calamari-plate-catamaran',
    'grilled-lobster-chicken-skewers-catamaran',
    'onboard-buffet-guests-catamaran-punta-cana',
    'canape-platter-onboard-buffet',
    'sushi-rolls-canapes-catamaran-punta-cana',
    'chef-ceviche-cups-onboard-buffet',
    'lobster-skewers-plate-sea-view-catamaran',
    'grilled-lobster-mixed-skewers-plate',
  ],
  // [2026-11-04, Sr. Fernando, MARKETING WEB] La columna vertical lleva ya el
  // vídeo «Party Boat» que mandó Marketing (antes era el de marca de relleno).
  // El clip de la rejilla (`videoProducto`) sigue siendo el de antes.
  // [2026-11-19, Sr. Fernando] Los 5 reels de arriba. Reparto en data/reels-producto.ts.
  reels: REELS_PRODUCTO.partyBoat,
  videoGaleria: '/video/eventos/party-boat-galeria.mp4',
  videoGaleriaCartel: { src: '/video/eventos/party-boat-cartel.mp4', poster: '/video/eventos/party-boat-cartel.jpg' },
  // [2026-11-17, MARKETING WEB / Sr. Fernando] El vídeo de los botes privados,
  // al lado del de party boat.
  videoGaleria2: '/video/private-boats.mp4',
  videoGaleriaCartel2: { src: '/video/private-boats-cartel.mp4', poster: '/video/private-boats-poster.jpg' },
  videoProducto: {
    src: '/video/eventos/party-boat.mp4',
    poster: '/fotos/bachelorette-party-boat-champagne-punta-cana.webp',
  },
  // FAQ de la ficha de party boat de la web del cliente. La web NO
  // traía una FAQ propia — se OMITE, no se inventa. El widget pide
  // los detalles por formulario, que es más honesto que inventar
  // respuestas a preguntas que nadie ha hecho.
  faq: [],
  cierreMeta: 'We reply in less than 24 h with your quote',
  cierreTitulo: 'Ready for your party boat?',
  cierreCta: 'Request a quote',
  cierreWhatsapp: false,
  ctaPrincipal: 'Request a quote',
  cotizacionPlegada: {
    titulo: 'Your event doesn’t fit a package?',
    sub: 'Weddings, large groups or a custom menu: we quote you free in 24 h.',
  },
}

// ────────────────────────────────────────────────────────────────────
// 2) BODAS — /weddings.php
// ────────────────────────────────────────────────────────────────────
//
// Copy portado de los bloques "Start Description" + "WHAT WE OFFER" +
// "What is included" + los 3 reviews de la web. El H1 "Weddings" se
// reescribe a "Vuestra boda, en el mar" — el wireframe aprobado usa
// la promesa en lenguaje directo, no la palabra suelta. Trust heredado
// verbatim: "Couples' Choice WeddingWire 2018-2021" (este dato es
// público, está en su sitio). El slogan ("May your Anchor be tight...")
// se MUESTRA como quotePrincipal sobre la foto principal del mosaico —
// es poesía, no una review con rating, y le da personalidad al hero
// sin meter el bloque de reviews que ya tiene la home.

const BODAS: FichaEvento = {
  slug: 'weddings',
  nombre: 'Weddings',
  // [v3 2026-08-06, WEBSITE-EVENTOS pags. 5-7] Copy APROBADO.
  eyebrow: 'Pre/post wedding celebrations',
  titulo: 'Wedding Celebrations at Sea',
  sub: 'Private catamaran weddings and pre/post wedding celebrations · Punta Cana – Bávaro.',
  chips: ['Up to 120 guests', 'Up to 6 hours', 'Dedicated coordinator'],
  // Slogan de la web del cliente. Va como quote sobre la foto del
  // mosaico — mismo lenguaje de quote destacada que la ficha de tour.
  quotePrincipal:
    '“May your Anchor be tight, your cork be loose, your rum be spiced, and your compass be true.”',
  descripcionLarga: [
    'Your wedding may last one day, but the memories should last a lifetime. Treat your family and friends to an unforgettable celebration aboard a private catamaran, where stunning Caribbean views, exceptional food, refreshing drinks, and great music come together for an experience unlike any other.',
    "Whether you're celebrating before or after the big day, a private charter is the perfect way to thank your guests for sharing such an important milestone with you. Relax, celebrate, and spend quality time with the people you love while we take care of every detail.",
    'For the ultimate experience, we highly recommend our 4-hour Private Charter, giving you more time to enjoy freshly prepared buffet-style dining, swim in the famous natural pool, snorkel, dance, and celebrate together.',
    'Celebrate your love. Thank your guests. Create memories that will last forever.',
  ],
  // [v3 2026-08-06, WEBSITE-EVENTOS pag. 5 + PowerPoint slide 79] Los dos
  // perks APROBADOS. El cliente los escribe con sus emojis y pide (slide 79)
  // que el mensaje vaya DESTACADO junto al widget, no perdido en un parrafo:
  // es la razon por la que un novio elige este barco y no otro.
  perks: [
    { icono: '🥂', texto: 'Complimentary Bride & Groom with groups of 14 guests or more' },
    { icono: '🍾', texto: 'Complimentary Champagne Toast for all wedding groups' },
  ],
  // En bodas, el tipo es SIEMPRE "Boda" — la landing misma lo
  // predefinine. El widget no pregunta tipo: lo muestra como un chip de
  // info, no como select. Por eso tipoFijo = 0 (apunta a "Boda") y
  // tiposEvento tiene un solo elemento.
  tiposEvento: ['Wedding'],
  tipoFijo: 0,
  formatosTitulo: 'Three moments, one boat',
  // "What we offer" de la web del cliente, traducido y condensado. La
  // web tenía 4 cards (Ceremony, Welcome Party, Rehearsal Dinner, After
  // Wedding Day) — se unifican en 3: Ceremonia, Welcome, Despedida. La
  // 4ª ("Rehearsal dinner") cae dentro de "Welcome party" (la cena de
  // ensayo es la Welcome del grupo).
  formatos: [
    {
      titulo: 'Ceremony on board',
      texto: 'Intimate, up to 40 guests. Decoration, officiant and a toast.',
      // Sin foto de ceremonia: va el barco fondeado frente a la playa
      // de palmeras (escenario de la ceremonia, sin fingir una que no
      // hay). Mismo criterio que el resto del proyecto (data/eventos.ts
      // versión anterior).
      foto: 'natural-pool-crowd-catamarans-punta-cana',
      fotoAlt: 'Guests in the natural pool of Punta Cana with catamarans anchored nearby',
    },
    {
      titulo: 'Welcome party',
      texto: 'Break the ice between the two families the day before.',
      foto: 'couple-coconuts-beach-catamaran-punta-cana',
      fotoAlt: 'Couple walking hand in hand on a Punta Cana beach with their catamaran behind',
    },
    {
      titulo: 'Farewell for the group',
      texto: 'The last day, everyone together, no formalities.',
      foto: 'group-toast-beach-signs-punta-cana',
      fotoAlt: 'Group of friends toasting with coconuts on a beach in Punta Cana',
    },
  ],
  incluyeTitulo: 'What’s Included',
  // 7 ítems — el "What is included" de la web del cliente. Se traducen
  // y se adaptan al lenguaje de la ficha de tour (texto corto, sin
  // sub-línea en los secundarios).
  incluye: [
    { titulo: 'Snorkeling', texto: 'Gear included and shallow water, suitable for every level.' },
    { titulo: 'Music', texto: 'Sound system on board and a custom playlist.' },
    { titulo: 'Floating bar', texto: 'Cocktails by the chef and a national open bar.' },
    // [2026-08-07, Samuel] LA PLAYA DESIERTA NO ENTRA EN TODOS: es la 3ª parada
    // y solo la da el paquete de 4 horas (el Premium — los otros tres son de
    // 3 h · 2 paradas, ver PAQUETES_COMIDA). Se queda en la lista con su
    // salvedad al final, igual que el brindis de abajo dice «Weddings only»:
    // sacarla escondería una parada que sí se vende, y dejarla sin condición
    // prometía tres paradas en los paquetes de 3 h.
    { titulo: 'Deserted beach', texto: 'Private stop with a coco loco. 4-hour Premium package only.' },
    // [2026-11-19, Sr. Fernando: «en todos los lugares que aparece fotos cambiar por go pro fotos»]
    { titulo: 'GoPro Photos', texto: 'GoPro photos of the whole event, uploaded to our online photo gallery. Free.' },
    { titulo: 'Food', texto: 'Freshly made in our floating kitchen, custom menu.' },
    { titulo: 'Coordinator', texto: 'One person just for you, from start to finish.' },
    // 8º ítem, y es EL dato que separa bodas de party boat: las dos
    // ocasiones comparten los 4 paquetes y los mismos incluidos comunes,
    // y bodas suma el brindis (TARIFARIO-WEB-ORIGINAL.md §3: «+ Champagne
    // toast solo en bodas»). Va aquí y no dentro de un paquete porque en
    // la web del cliente entra en TODOS.
    { titulo: 'Champagne toast', texto: 'A toast with all your guests. Weddings only.' },
  ],
  // MISMOS 4 PAQUETES QUE PARTY BOAT, mismo array (PAQUETES_COMIDA):
  // `weddings.php` publica el tarifario idéntico —mismos precios, mismos
  // menús, misma base 1-12 + persona extra— y así lo pedía el plan
  // 03-eventos.md. Con esto la landing de bodas gana lo mismo que ganó
  // party boat: el bloque de paquetes en la columna izquierda y la
  // reserva online (calculadora) encima del formulario, sin tocar
  // pages/evento.tsx — las dos piezas se pintan solas cuando el evento
  // tiene `paquetes`.
  barras: {
    titulo: 'Choose your bar',
    intro:
      'Every wedding package sails with our Caribbean open bar included. Upgrade it if you want wine, cocktails or premium labels for the toast — the price is per guest, on top of your food package.',
    items: BARRAS_EVENTO,
  },
  paquetes: {
    titulo: 'Wedding Packages',
    // [v3 2026-08-06, WEBSITE-EVENTOS pag. 7] Intro APROBADA, literal —
    // incluye la regla de los novios gratis y el brindis, repetidos aqui a
    // proposito por el cliente (ya estan arriba en los perks).
    intro:
      'Choose from one of our four all-inclusive wedding packages, each designed to give you and your guests an unforgettable celebration at sea. Every package includes the complete onboard experience listed in What’s Included above. The only differences are the menu, tour duration, and price, so you can select the option that best suits your wedding celebration and budget. As a special thank you for celebrating with us, the Bride & Groom sail complimentary with groups of 14 guests or more, and every wedding package includes a complimentary champagne toast to celebrate your special day. Simply choose your preferred package, and your total price will be calculated automatically based on the number of guests in your group.',
    items: PAQUETES_COMIDA,
    nota: NOTA_PAQUETES,
  },
  // La única foto de boda real del repo: la novia a bordo con su
  // grupo. ES LA PORTADA — la 1ª del mosaico. Las 12 siguientes son la
  // galería del cliente.
  foto: 'pre-wedding-boat-party-punta-cana',
  fotoAlt: 'Pre-wedding boat party in Punta Cana',
  // [2026-08-21] Las fotos de EVENTS/WEDDINGS, y SOLO esas.
  // [2026-08-23, 2ª entrega] 20 → 15. El cliente pidió «eliminar fotos de
  // parejas, solo dejar las que quedan en la carpeta» y quitó CINCO archivos de
  // su carpeta: `Karaya HD (5)` (la novia con sus damas), `Karaya medium (3)` y
  // `New Project - 2024-02-12...` (novios besándose — la segunda, además,
  // delante de un mural con marca ajena bien legible), `Montaje bodas` (mesas
  // vacías) y `privaxcy` (novios bajo el arco floral). Eran, por orden
  // alfabético de la carpeta, las `ev-weddings` 14, 16, 17, 18 y 19.
  //
  // ⚠️ El borrado no se vio a la primera: la carpeta nueva se copió encima de la
  // vieja saltando los archivos que ya existían, así que entraron las altas
  // pero no las bajas. Salió comparando con la descarga limpia del OneDrive del
  // cliente. Si vuelve a pasar, la señal es que la web enseña fotos que ya no
  // están en la carpeta.
  //
  // `pre-wedding-boat-party-punta-cana` NO está en la lista de bajas, así que la portada de la
  // landing (`foto`, arriba) sigue en pie.
  galeria: [
    'wedding-ceremony-private-catamaran-punta-cana',
    'couple-heart-sand-beach-punta-cana',
    'bride-bridesmaids-sashes-punta-cana',
    'pre-wedding-boat-party-punta-cana',
    'group-celebration-signs-beach-punta-cana',
    'bride-groom-wedding-catamaran-punta-cana',
    'group-party-hats-private-catamaran-punta-cana',
    'large-group-bow-private-catamaran-punta-cana',
    'wedding-guests-matching-shirts-beach-punta-cana',
    'large-group-natural-pool-catamarans-bavaro',
    'large-group-catamaran-dusk-punta-cana',
    'crew-serving-lobster-private-catamaran',
    'guests-drinks-natural-pool-punta-cana',
    'couple-underwater-kiss-snorkeling-punta-cana',
    'sea-turtles-shallow-water-punta-cana',
  ],
  fotosMenu: [
    'grilled-lobster-fish-octopus-platter-catamaran',
    'seafood-platter-catamaran-deck-sea-view',
    'lobster-fish-calamari-plate-catamaran',
    'grilled-lobster-chicken-skewers-catamaran',
    'onboard-buffet-guests-catamaran-punta-cana',
    'canape-platter-onboard-buffet',
    'sushi-rolls-canapes-catamaran-punta-cana',
    'chef-ceviche-cups-onboard-buffet',
    'lobster-skewers-plate-sea-view-catamaran',
    'grilled-lobster-mixed-skewers-plate',
  ],
  // [2026-11-14, Gerencia/Marketing] La columna vertical lleva ya el reel de
  // la boda de Kendra & Vernon (sin el logo afro) que mandó Marketing; antes
  // era el vídeo de marca de relleno. El cartel es un recorte corto y mudo del
  // mismo reel, con la portada que entregaron. Sigue sin `videoProducto` 16:9
  // para la rejilla.
  // [2026-11-19, Sr. Fernando] Los 5 reels de arriba. Reparto en data/reels-producto.ts.
  reels: REELS_PRODUCTO.weddings,
  videoGaleria: '/video/eventos/weddings-reel.mp4',
  videoGaleriaCartel: { src: '/video/eventos/weddings-reel-cartel.mp4', poster: '/video/eventos/weddings-reel-poster.jpg' },
  // [2026-11-17, MARKETING WEB / Sr. Fernando] El vídeo de los botes privados,
  // al lado del reel de boda.
  videoGaleria2: '/video/private-boats.mp4',
  videoGaleriaCartel2: { src: '/video/private-boats-cartel.mp4', poster: '/video/private-boats-poster.jpg' },
  videoProducto: null,
  // FAQ de bodas — las 3 preguntas de la web del cliente + 1
  // pregunta sobre el Dress code (la más común, sale de la práctica
  // de coordinar con novios).
  faq: [
    {
      p: 'What if it rains on the wedding day?',
      r: 'Full refund or a date change, at no cost.',
    },
    {
      p: 'How many guests can come on board?',
      r: 'Up to 120 guests, with two deck levels for the ceremony and the banquet.',
    },
    {
      p: 'Can we bring our own wedding planner?',
      r: 'Yes, we work with the wedding planners in the area and we coordinate with yours without any trouble.',
    },
    {
      p: 'Is there a dress code?',
      r: 'We recommend comfortable clothes and shoes that can get wet (there is a stop where you go ashore at the deserted beach).',
    },
  ],
  cierreMeta: 'We reply in less than 24 h with your quote',
  cierreTitulo: 'Let’s talk about your wedding',
  cierreCta: 'Request a wedding quote',
  cierreWhatsapp: true,
  ctaPrincipal: 'Request a wedding quote',
  // En party boat lo que se cotiza es «lo que no cabe en un paquete»; en
  // una boda, lo que hay ALREDEDOR de la comida (ceremonia, montaje,
  // coordinación), que es justo lo que ningún paquete cierra.
  cotizacionPlegada: {
    titulo: 'Does your wedding need more than a package?',
    sub: 'Ceremony on board, decoration or a custom menu: we quote it free within 24 h.',
  },
}

// ────────────────────────────────────────────────────────────────────
// 3) MICE — /mice.php
// ────────────────────────────────────────────────────────────────────
//
// Copy portado de los bloques "Start Description" + la banda de stats
// del prototipo. La web del cliente usaba el título en 4 colores (M /
// I / C / E); aquí se sustituye por "Eventos corporativos a bordo" — el
// acrónimo "MICE" ya se ve en la migaja y en el eyebrow, no hace
// falta repetirlo en el H1. Las 4 stats (pax por barco / multi-barco
// / factura / seguro) se portan VERBATIM del data/eventos.ts versión
// anterior (ya homologadas con el cliente, según el comentario previo).
//
// La web tenía 2 links externos (snorkel & party business activity /
// corporate programs & activities) — se OMITE: el primero apunta a
// /events-party-boat-puntacana.php (la landing misma) y el segundo a
// karayapuntacana.com (un sitio externo, no verificado). El usuario
// corporativo que quiera el snorkel activity ya está en la landing de
// party boat; el segundo link se omite por no tener URL aprobada.
//
// ⚠️ HASTA EL 2026-08-24 ESTA LANDING NO TENÍA `paquetes` A PROPÓSITO (Samuel,
// 2026-07-28: «en MICE sí deja el formulario como está»). Party boat y bodas
// ganaron reserva online porque tienen tarifario público de precio cerrado; un
// incentivo de 300 pax en convoy multi-barco no lo tiene y no lo puede tener.
//
// [2026-08-24, UPDATES 08/22 del cliente, pág. 6] «En la sección MICE/Corporate
// hay que agregar los paquetes debajo de KARAYA (los que están en los otros 2
// eventos)». Se añaden — pero con `soloEscaparate`, que es la mitad del
// interruptor que el cliente pidió. La landing ENSEÑA los 4 paquetes y NO gana
// reserva online: el formulario de cotización sigue desplegado y sigue siendo
// el camino de conversión. Así el argumento de 2026-07-28 se mantiene en pie —
// lo que no tiene tarifa cerrada sigue sin poder reservarse— y el cliente ve en
// la página lo que pidió ver. El porqué largo, en el JSDoc de `soloEscaparate`.
//
// KARAYA es el `barcoInsignia` de esta landing, y los paquetes van PEGADOS a
// él. La primera lectura de la petición se conformó con que cayeran más abajo
// en la página (barco → formatos → incluye → paquetes) para no reordenar la
// plantilla que comparten las tres landings, y Samuel lo corrigió el mismo día:
// «en MICE los paquetes hay que subirlos, van debajo de la sección que nombra
// al barco karaya». Ahora pages/evento.tsx los coloca en uno de dos sitios
// según haya `barcoInsignia` o no, así que bodas y party boat conservan el
// suyo.

const EMPRESAS: FichaEvento = {
  slug: 'corporate',
  nombre: 'Corporate & MICE',
  eyebrow: 'MICE · Corporate groups',
  titulo: 'Corporate Events & MICE',
  sub: 'Meetings · Incentives · Conferences · Exhibitions · Punta Cana – Bávaro.',
  chips: ['Up to 300 guests on Karaya', 'Multi-boat', 'Tax invoice'],
  // [v3 2026-08-06, PowerPoint slide 80] «Agregar seccion con este barco:
  // catamaran mas grande del Caribe, +200 personas, cocina a bordo».
  // El superlativo va tal cual porque el cliente lo escribe DOS veces (la
  // slide y el copy aprobado de la pag. 3), pero es un claim fuerte y sin
  // fuente: anotado para la entrega.
  // Las cifras salen del copy APROBADO (1.000 m², 300 huespedes), que gana
  // sobre el «+200» de la slide — «up to 300» lo contiene — y sobre el «400»
  // de su web vieja.
  // ⚠️ [placeholder-v3] La foto es la del Karaya que ya vive en la flota. Las
  // buenas estan en el material de Trafic Experience segun la reunion:
  // pedidas (indice de planes, peticion 5).
  barcoInsignia: {
    nombre: 'Karaya Punta Cana by Hispaniola',
    titulo: 'Our flagship MICE venue',
    texto:
      'The largest event catamaran in the Caribbean, and the setting for conferences, gala dinners, award ceremonies and cocktail receptions on the water.',
    datos: ['Nearly 1,000 m² of event space', 'Up to 300 guests', 'Full kitchen on board'],
    foto: 'flota-karaya',
    fotoAlt: 'Karaya, the two-level event catamaran, anchored in Punta Cana',
  },
  // MICE no tiene quote de review de 5★ (es institucional, no consumer).
  // Traducido del original en inglés de la web del cliente (auditoría
  // responsive 2026-07-17: la sección quedaba en inglés sobre una web con
  // default ES). Mismos hechos y promesas, sin añadir ni quitar nada.
  // [v3 2026-08-06, WEBSITE-EVENTOS pags. 3-4] Los 4 parrafos APROBADOS.
  //
  // ⚡ AQUI SE RESUELVE MEDIA PETICION 5 DEL INDICE. El plan daba por «posible
  // ruido de transcripcion» que Miguel llamara «Eclipse» al barco de la slide
  // 80 — y no lo era: la descripcion que habia AQUI, portada de su web vieja,
  // decia literalmente «Eclipse by Hispaniola es tu sede MICE de referencia:
  // el barco mas grande de Punta Cana (~1.000 m²)… capacidad maxima para 400
  // personas». Eclipse es el nombre ANTIGUO del mismo barco y el copy aprobado
  // lo renombra a «Karaya Punta Cana by Hispaniola».
  // Quedan tres cifras del mismo barco en tres sitios: 400 (web vieja), 300
  // (copy aprobado) y «hasta 350» en la ficha de flota (data/nosotros.ts).
  // Manda el copy aprobado: 300. Las otras dos se unifican en F5, que es donde
  // se toca la flota.
  descripcionLarga: [
    'From executive retreats and incentive trips to conferences, product launches, team building events, and company celebrations, Hispaniola Aquatic Adventures transforms ordinary corporate gatherings into unforgettable experiences on the Caribbean Sea.',
    "Our flagship MICE venue, Karaya Punta Cana by Hispaniola, is one of Punta Cana's premier event boats. With nearly 1,000 m² of event space and a capacity of up to 300 guests, it's the perfect setting for conferences, networking events, award ceremonies, gala dinners, cocktail receptions, live entertainment, and private celebrations.",
    'From freshly prepared buffet-style dining and premium open bars to live music, DJs, entertainment, branding opportunities, and seamless event coordination, we provide everything you need to create a truly memorable experience.',
    'When business meets paradise, extraordinary events happen. Let us help you create one your guests will never forget.',
  ],
  tiposEvento: [
    'Incentive',
    'Team building',
    'Convention closing',
    'Annual convention',
    'Product launch',
    'Other',
  ],
  tipoFijo: -1, // empresas: el visitante elige
  formatosTitulo: 'Formats',
  formatos: [
    {
      titulo: 'Incentive',
      texto: 'The year’s reward for the sales team.',
      foto: 'corporate-team-bow-private-catamaran',
      fotoAlt: 'Corporate team celebrating on the bow of a private catamaran in Punta Cana',
    },
    {
      titulo: 'Team building',
      texto: 'Regatta, snorkeling challenges, activities on board.',
      foto: 'canape-buffet-event-catamaran-deck',
      fotoAlt: 'Guests at a canapé buffet on the covered deck of an event catamaran',
    },
    {
      titulo: 'Convention closing',
      texto: 'Farewell cocktail while cruising at sunset.',
      foto: 'ceviche-cups-canapes-event-buffet',
      fotoAlt: 'Ceviche cups and canapés at an onboard event buffet in Punta Cana',
    },
  ],
  // [v3 2026-08-07, pedido de Samuel] FUERA «What an event planner needs to
  // know» en /corporate. La lista se vacía y con ella desaparece la sección
  // entera: `IncluyeEvento` devuelve null cuando `incluye` está vacío, así que
  // no hay nada que desmontar en la página — y las otras dos landings
  // (party-boat y bodas) conservan la suya intacta.
  // El titular se queda porque el tipo lo exige y porque, si la sección
  // vuelve, vuelve con su nombre.
  //
  // ⚠️ LO QUE SE LLEVA POR DELANTE son los 4 datos operativos que un DMC o un
  // head de eventos pregunta primero: capacidad real por barco y montajes
  // multi-barco, plan B por meteorología POR ESCRITO, transfers desde los
  // hoteles sede y condiciones de facturación corporativa. Eran copy aprobado
  // y homologado, y de los cuatro solo la capacidad sobrevive en otra parte
  // (la FAQ de esta misma página: «120 guests per boat»). Los otros tres no
  // los cuenta nadie más en la web.
  incluyeTitulo: 'What an event planner needs to know',
  incluye: [],
  // Foto de portada: la cubierta llena de grupos sentados comiendo.
  foto: 'corporate-catamaran-event-punta-cana',
  fotoAlt: 'Corporate catamaran event in Punta Cana',
  // [2026-08-21] Las 9 fotos de EVENTS/CORPORATE, y SOLO esas. Las `mice-*`
  // salen de aquí; siguen vivas en las cards de ocasión de esta misma página.
  galeria: [
    'corporate-incentive-trip-private-catamaran',
    'corporate-catamaran-event-punta-cana',
    'large-corporate-boat-event-punta-cana',
    'large-group-bow-catamaran-punta-cana',
    'corporate-event-catering-private-catamaran',
    'guests-buffet-plates-corporate-event',
    'group-personalized-life-rings-event-punta-cana',
    'team-building-boat-experience-punta-cana',
    'sea-turtle-punta-cana-protected-waters',
  ],
  fotosMenu: [
    'grilled-lobster-fish-octopus-platter-catamaran',
    'seafood-platter-catamaran-deck-sea-view',
    'lobster-fish-calamari-plate-catamaran',
    'grilled-lobster-chicken-skewers-catamaran',
    'onboard-buffet-guests-catamaran-punta-cana',
    'canape-platter-onboard-buffet',
    'sushi-rolls-canapes-catamaran-punta-cana',
    'chef-ceviche-cups-onboard-buffet',
    'fruit-skewers-onboard-catering',
    'croquettes-onboard-catering-buffet',
    'grilled-lobster-tray-onboard-catering',
    'catering-buffet-line-guests-on-board',
    'plate-lobster-sushi-onboard-buffet',
    'serving-grilled-lobster-onboard-buffet',
    'lobster-skewers-plate-sea-view-catamaran',
    'grilled-lobster-mixed-skewers-plate',
  ],
  // ⚠️ PLACEHOLDER, igual que en las otras dos. El clip real de corporate va
  // en la rejilla, abajo.
  // [2026-11-19, Sr. Fernando: «Mice num1»] El placeholder deja paso al vídeo
  // «Private Boats» que mandó Marketing. Es el único reel de MICE, así que va
  // en la columna 9:16 de siempre y no en fila de reels.
  videoGaleria: REELS_PRODUCTO.mice.src,
  videoGaleriaCartel: { src: REELS_PRODUCTO.mice.cartel!, poster: REELS_PRODUCTO.mice.poster },
  videoProducto: {
    src: '/video/eventos/corporate.mp4',
    poster: '/fotos/event-catamaran-banquet-tables-punta-cana.webp',
  },
  // [2026-08-24, UPDATES 08/22 del cliente, pág. 6] Los 4 paquetes, EN MODO
  // ESCAPARATE (`soloEscaparate`). Ver el bloque ⚠️ de arriba y el JSDoc del
  // campo: la landing los enseña pero no se reserva aquí — el formulario de
  // cotización sigue desplegado y sigue siendo el camino de conversión.
  //
  // `items` apunta al MISMO array que party boat y bodas, que es lo que pidió
  // el cliente («los que están en los otros 2 eventos»). No hay tarifario MICE
  // propio: la fuente canónica solo publica estos precios para party boat y
  // bodas (TARIFARIO-WEB-ORIGINAL.md §3).
  barras: {
    titulo: 'Choose your bar',
    intro:
      'Every catering package sails with our Caribbean open bar included. Upgrade it for receptions and gala dinners — the price is per guest, on top of the catering package.',
    items: BARRAS_EVENTO,
  },
  paquetes: {
    titulo: 'Onboard Catering Packages',
    // ⚠️ COPY DE LA CASA, PENDIENTE DE APROBAR. La intro de party boat y bodas
    // no vale aquí: remite a un «What's Included above» que esta landing no
    // tiene, y habla de «your celebration», que no es como se vende un
    // incentivo. Esto es redacción nuestra, mínima y sin inventar ningún dato
    // —solo enlaza lo que ya dice la propia página (buffet y open bar, en su
    // copy aprobado) con lo que ahora se enseña—, y dice en voz alta lo que el
    // botón NO hace. Hay que pedirle al cliente la versión suya.
    intro:
      'The same onboard catering packages we serve on our party boats and weddings, available for corporate groups. Prices are per group and cover up to 12 guests, with a set rate for each additional guest. For larger groups, multi-boat convoys or a custom menu, tell us about your event and we will quote it.',
    items: PAQUETES_COMIDA,
    nota: NOTA_PAQUETES,
    soloEscaparate: true,
  },
  // FAQ corporativa — 4 preguntas operativas, las que un DMC
  // (destination management company) o un head de eventos hace
  // primero. Copiadas del data/eventos.ts versión anterior.
  faq: [
    {
      p: 'What is the maximum capacity per boat?',
      r: '120 guests per boat. For larger groups we run multiple boats in convoy.',
    },
    {
      p: 'Do you work with our DMC or agency?',
      r: 'Yes, we have net rates for DMCs and can invoice locally or internationally.',
    },
    {
      p: 'What is the cancellation policy?',
      r: 'Free cancellation up to 7 days before. Bad-weather plan B in writing.',
    },
    {
      p: 'Can you handle several languages on deck?',
      r: 'Yes, bilingual crew (ES/EN), and we arrange guides in other languages on request.',
    },
  ],
  cierreMeta: 'We get back to you within 24 h with your proposal',
  cierreTitulo: 'Plan your corporate event',
  cierreCta: 'Request a proposal',
  cierreWhatsapp: false,
  ctaPrincipal: 'Request a proposal',
  // La web del cliente tenía "Dossier corporativo (PDF)" como CTA
  // secundario — el PDF no existe como asset. Se pinta igual (es
  // promesa de contacto, no de descarga) y la página de gracias
  // cierra el ciclo ofreciendo el dossier por WhatsApp si el cliente
  // lo pide.
  ctaSecundaria: 'Request the corporate dossier (PDF)',
}

export const EVENTOS: Record<FichaEvento['slug'], FichaEvento> = traducible({
  'party-boat': PARTY_BOAT,
  weddings: BODAS,
  corporate: EMPRESAS,
})

/** Lista ordenada de las 3 landings — para el selector de "Otras
 *  ocasiones" de cada evento y para el megamenú de Eventos. */
export const EVENTOS_ORDEN: FichaEvento[] = traducible([PARTY_BOAT, BODAS, EMPRESAS])

/** WhatsApp del negocio. Mismo número que ficha de tour. */
export const WHATSAPP_URL = 'https://wa.me/18293052804'
