// Tipos del contrato con Odoo. Espejo exacto de lo que devuelve
// `hispaniola_web`; si aqui algo no cuadra con el backend, manda el backend.
//
// Convencion del repo del front: nombres de archivo y comentarios en espanol,
// UI en ingles. Los nombres de campo son los del JSON (ingles) a proposito: son
// contrato, no copy.

export type Moneda = 'USD'
export type Paquete = 'light' | 'premium'
export type BaseAddOn = 'person' | 'group'
export type ModeloPrecio = 'flat' | 'dual' | 'tiers' | 'marginal'
export type ModoReserva = 'full' | 'quote' | 'inquiry'
export type Turno = 'am' | 'pm'

/** Sobre comun de todas las respuestas. El `error` es un codigo ESTABLE:
 *  ramificar por el, nunca por el `message` (que es texto para humanos). */
export type RespuestaOk<T> = { ok: true; data: T } & Record<string, unknown>
export type RespuestaError = { ok: false; error: string; message: string } & Record<string, unknown>
export type Respuesta<T> = RespuestaOk<T> | RespuestaError

/** Hotel de recogida tal y como lo gestiona el back-office (`haa.hotel`).
 *  El funnel ofrece ESTOS y no una lista propia: un nombre escrito a mano no
 *  casa con ninguna ficha, y sin ficha no hay tabla de recogidas. */
export type Hotel = {
  id: number
  name: string
  zone: string
}

export type Tramo = {
  from: number
  to: number | null
  price: number
  kind: 'group' | 'person'
  note: string | null
  /** Suplemento POR PERSONA que acompaña a la tarifa de grupo — el «Extra
   *  Price» de Odoo. Solo viene relleno en los tramos `group`: cuando el precio
   *  pasa a ser por cabeza, el extra ya no se cobra. */
  extra_per_pax?: number | null
}

export type Horario = {
  departure: string
  back: string | null
  slot: Turno
}

export type Variante = {
  slug: string
  name: string
  description: string | null
  capacity_label: string | null
  duration_label: string | null
  /** Numerico a proposito: decidir la carta comparando el TEXTO ("3 hours")
   *  ya rompio una vez en el front. */
  duration_hours: number | null
  photo: string | null
  min_pax: number
  capacity: number | null
  tiers: Tramo[]
  schedules: Horario[]
}

export type AddOn = {
  slug: string
  label: string
  description: string | null
  note: string | null
  base: BaseAddOn
  price: number
  default_on: boolean
  /** [2026-10-14] Se cobra siempre que aplique (la comida del Maite y del
   *  Santa Maria): sale marcado y no se puede quitar. */
  mandatory?: boolean
  /** Slugs de variante a las que aplica. Vacio = a todas. */
  only_variants: string[]
  /** Condicion por tamano de grupo. null = sin limite por ese lado. */
  min_pax?: number | null
  max_pax?: number | null
}

export type PromoWeb = {
  pct: number
  label: string
  /** Último día (AAAA-MM-DD) en que se puede reservar con la promo. */
  until: string | null
  /** Si aplica, el 5% por reservar con 30 días no se suma. */
  excludes_early_booking: boolean
  /** [2026-11-24] Si viene, la promo vale SOLO para esas variantes (el
   *  Premium de eventos): se pinta en su tarjeta, no en todo el producto. */
  variants?: string[]
}

export type Tour = {
  slug: string
  id: number
  name: string
  short_description: string | null
  photo: string | null
  audience: string | null
  duration: string | null
  rating: number | null
  reviews: number | null
  zone: string | null
  booking_mode: ModoReserva
  pricing_model: ModeloPrecio
  max_pax: number | null
  adult_price: number | null
  child_price: number | null
  premium_upgrade: number | null
  deposit_pct: number
  infants_are_free: boolean
  min_days_ahead: number
  max_days_ahead: number | null
  schedules: Horario[]
  variants: Variante[]
  addons: AddOn[]
  /** [2026-10-30] Promo de temporada vigente (oferta `promo` de Odoo). */
  promo?: PromoWeb | null
  tiers?: Tramo[]
  marginal?: { included_pax: number; extra_price: number }
  included?: string[]
  bring?: string[]
  terms?: { title: string; body: string }[]
}

export type Pax = {
  adults: number
  children?: number
  infants?: number
}

export type LineaPrecio = {
  label: string
  quantity: number
  unit_price: number
  amount: number
}

export type LineaAddOn = {
  slug: string
  label: string
  base: BaseAddOn
  /** [2026-11-19] `transporte` = el transporte privado, que se cobra entero
   *  con el depósito (`paid_in_full`). `fundacion` = producto de la tienda. */
  kind?: 'tour' | 'fundacion' | 'transporte'
  paid_in_full?: boolean
  unit_price: number
  quantity: number
  amount: number
}

export type DescuentoAplicado = {
  id: string
  label: string
  pct: number
  /** false = se propone pero no se aplica: nadie puede verificarlo sin cuentas
   *  (el caso de «ya he venido»). Lo confirma el equipo. */
  granted: boolean
}

/** El desglose que devuelve el servidor. **Es la unica autoridad de precio.**
 *  El front puede seguir calculando para pintar rapido, pero lo que se cobra
 *  y lo que se guarda en Odoo sale de aqui. */
export type Cotizacion = {
  ok: boolean
  currency: Moneda
  pricing_model: ModeloPrecio
  package: Paquete
  pax: { adults: number; children: number; infants: number; total: number; billable: number }
  variant: string | null
  tier: Tramo | null
  lines: LineaPrecio[]
  base: number
  addons: LineaAddOn[]
  addons_total: number
  /** [2026-11-19] El transporte privado, si está contratado. */
  private_transport?: LineaAddOn | null
  subtotal: number
  discounts: DescuentoAplicado[]
  discount_pct: number
  discount_amount: number
  /** El 5% por pagar en efectivo. Va aparte porque se calcula sobre el SALDO
   *  —lo que se paga el dia del tour—, no sobre el total. */
  cash_discount?: number
  promo: { code: string; amount: number } | null
  total: number
  deposit_pct: number
  deposit: number
  balance: number
}

export type EstadoPedido =
  | 'draft'
  | 'abandoned'
  | 'pending_payment'
  | 'payment_failed'
  | 'paid'
  | 'confirmed'
  | 'cancelled'

export type Pedido = {
  code: string
  reference: string
  state: EstadoPedido
  step: string | null
  tour: string | null
  tour_name: string | null
  variant: string | null
  variant_name: string | null
  package: Paquete
  children_premium: boolean
  date: string | null
  schedule_index: number
  departure: string | null
  back: string | null
  pax: { adults: number; children: number; infants: number; total: number }
  contact: { first_name: string; last_name: string; email: string; phone: string; country: string }
  pickup: { hotel: string; room: string; notes: string; time: string }
  occasion: string | null
  occasion_note: string | null
  how_found: string | null
  dishes: { guest: number; dish: string }[]
  addons: string[]
  /** [2026-11-19] Si el pedido lleva el transporte privado contratado. */
  private_transport?: boolean
  amounts: {
    currency: Moneda
    base: number
    addons: number
    discount: number
    total: number
    deposit: number
    balance: number
    paid: number
  }
  quote: Partial<Cotizacion>
  payment_status: string | null
  reservation_status: string | null
  created_at: string | null
  /** Solo lo devuelve `start`. Guardarlo: sin el no se puede seguir editando
   *  el checkout. */
  token?: string
}

export type Reserva = {
  code: string
  reservation_number: string
  status: 'pending' | 'confirmed' | 'cancelled'
  payment_status: string
  tour: { slug: string | null; name: string; photo: string | null; duration: string | null; audience: string | null }
  variant: string | null
  package: Paquete | null
  date: string | null
  /** 'am' | 'pm' — el turno real del tour, tal y como está en Odoo. */
  time_slot: 'am' | 'pm' | null
  /** Hora de SALIDA del tour ('1:00 PM'). No confundir con la de recogida. */
  start_time: string | null
  end_time: string | null
  pickup_time: string | null
  pax: { adults: number; children: number; infants: number; total: number }
  dishes: { guest: number; dish: string }[]
  /** [2026-10-10] Odoo ya no acepta cambios (48 h antes del tour). Sirve para
   *  avisar ANTES de dejar elegir, no al pulsar «Save menu». */
  changes_locked?: boolean
  addons: { name: string; quantity: number; amount: number }[]
  pickup: { hotel: string; room: string }
  /** `balance` es lo que se cobra AHORA (la inicial si no ha pagado nada);
   *  `balance_total` es todo lo que queda por pagar. */
  amounts: {
    currency: Moneda; total: number; deposit: number; balance: number
    balance_total?: number; refunded: number
    /** Desglose: lo que suma en positivo y cada descuento, con su nombre. */
    lines?: { key: string; label: string; amount: number; detail: string | null }[]
    /** Como esta el cobro, con las mismas palabras que usa la oficina. */
    due_label?: string
  }
  balance_due: string | null
  contact: { name: string; email: string; phone: string }
  created_at: string | null
  comment?: string
  payments?: IntentoPago[]
}

export type IntentoPago = {
  reference: string
  provider: 'stripe' | 'paypal' | 'manual'
  kind: 'deposit' | 'balance' | 'full'
  amount: number
  currency: Moneda
  state: string
  card: { brand: string | null; last4: string | null } | null
  error: string | null
  captured_at: string | null
}

export type IntencionPago = {
  provider: 'stripe' | 'paypal'
  payment_reference: string
  amount: number
  currency: Moneda
  kind: 'deposit' | 'balance' | 'full'
  /** Stripe */
  client_secret?: string
  publishable_key?: string
  /** PayPal */
  paypal_order_id?: string
  approve_url?: string
}

export type DiaDisponible = {
  date: string
  available: boolean
  slots: Record<Turno, {
    available: boolean
    reason: 'stop_sales' | 'not_enough_seats' | null
    seats_left: number | null
  }>
}

export type Disponibilidad = {
  tour: string
  variant: string | null
  capacity: number | null
  from: string
  to: string
  days: DiaDisponible[]
}

export type ConfigPublica = {
  currency: Moneda
  default_deposit_pct: number
  site_url: string
  payments: {
    stripe: { enabled: boolean; publishable_key: string; environment: 'test' | 'live' }
    paypal: { enabled: boolean; client_id: string; environment: 'sandbox' | 'live' }
  }
  /** Las ofertas tal y como están en Odoo. `kind` es la clase de la oferta
   *  (`group`, `early_booking`, `cash`…) y `min_pax` / `days_in_advance` la
   *  condición: con eso la web redacta la regla («Groups of 6+ save 5%») sin
   *  guardarse ninguna cifra propia. Ver `useDescuentoGrupo`. */
  discounts: {
    id: string
    label: string
    pct: number
    auto: boolean
    kind?: string
    min_pax?: number
    days_in_advance?: number
  }[]
  discount_cap_pct: number
}

/** Lo que se manda en cada `sync`. TODO es opcional: el guardado es parcial,
 *  asi que mandar solo `{contact: {email}}` no borra el nombre ya guardado. */
export type ParcheCheckout = {
  step?: 'start' | 'contact' | 'menu' | 'pickup' | 'payment'
  variant?: string | null
  package?: Paquete
  /** Los niños comen del menú Premium de adulto (+`upgradePremium` cada uno).
   *  Todo o nada: no hay medio grupo. */
  children_premium?: boolean
  date?: string | null
  schedule_index?: number
  pax?: Partial<Pax>
  contact?: Partial<{
    first_name: string
    last_name: string
    email: string
    phone: string
    country: string
    language: string
  }>
  pickup?: Partial<{ hotel: string; room: string; notes: string; time: string }>
  occasion?: string | null
  occasion_note?: string
  how_found?: string
  note?: string
  promo_code?: string
  discounts?: string[]
  dishes?: (string | { guest: number; dish: string })[]
  addons?: string[]
  /** [2026-11-19, Sr. Fernando] Transporte privado ida y vuelta. El importe lo
   *  pone Odoo según la zona del hotel. */
  private_transport?: boolean
  meta?: MetaOrigen
  /** [2026-10-30] Casillas del último paso (anexo HAA-LEG-002, apartado D).
   *  Campo NUEVO: Odoo todavía no lo conoce. Viaja en un `sync` aparte, justo
   *  antes de `/pay`, para que un back que lo rechace no se lleve por delante
   *  el guardado del formulario. Ver PARA-DERICK.md §4. */
  legal_acceptance?: AceptacionLegal
  /** [27/11, Marketing] Casilla «Quiero recibir ofertas y novedades» del paso
   *  de contacto. Solo se manda cuando está MARCADA: Odoo la apunta en la
   *  ficha del cliente (`marketing_opt_in` + fecha). Un `false` no retira un
   *  permiso dado antes; la baja va por el enlace de los correos. */
  consent?: { marketing_optin?: boolean }
}

/** Constancia de aceptación de las políticas. Ejemplo:
 *  `{ accepted_at: '2026-10-29T18:32:05.120Z', version: 'HAA-LEG-002 · 29 de
 *  octubre de 2026', channel: 'web', image_consent: false }` */
export type AceptacionLegal = {
  /** Cuándo marcó la casilla de Términos. ISO 8601 en UTC. */
  accepted_at: string
  /** Versión de las políticas que vio. Hoy, «HAA-LEG-002 · 29 de octubre de 2026». */
  version: string
  /** Desde la web siempre 'web'. Enlace de pago y firma a bordo los pone Odoo. */
  channel: 'web'
  /** Casilla 2: autoriza fotos y video en redes, web y publicidad. */
  image_consent: boolean
}

/** De donde viene la visita. Se guarda en el pedido para poder atribuir la
 *  venta: sin esto, «¿de donde salen las reservas?» no tiene respuesta. */
export type MetaOrigen = {
  url?: string
  referrer?: string
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  /** Meta: nombre del anuncio. */
  utm_content?: string
  /** Meta: conjunto de anuncios. */
  utm_term?: string
  /** Página de aterrizaje de la visita (con sus parámetros). */
  landing?: string
  language?: string
  /** [2026-12-12] API de conversiones de Meta: cookie `_fbp` del píxel. */
  fbp?: string
  /** Cookie `_fbc`, o construida con el `fbclid` del clic (fb.1.<ms>.<fbclid>). */
  fbc?: string
  fbclid?: string
}
