import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Check } from 'lucide-react'
import * as FancyButton from '@/components/alignui/fancy-button'
import { Logo } from '@/components/ui/logo'
import { Meta } from '@/components/seo/meta'
import { PasoMenu } from '@/components/reservar/paso-menu'
import { PasoRecogida } from '@/components/reservar/paso-recogida'
import { BannerPremium } from '@/components/reservar/banner-premium'
import { PasoContacto } from '@/components/reservar/paso-contacto'
import { PasoPago, type DatosPago, type EnlaceStripe } from '@/components/reservar/paso-pago'
import { ResumenReserva } from '@/components/reservar/resumen-reserva'
import { BarraMovilReserva } from '@/components/reservar/barra-movil-reserva'
import { etiquetaOcasion, nombreCompletoValido, partesDelNombre, telefonoDe, PREFIJO_INICIAL, type DatosCelebracion, type DatosContacto, type DatosRecogida, type Paquete } from '@/components/reservar/tipos'
import { maxPersonasDe } from '@/components/tour/widget-reserva'
import { formatoDinero, TOURS, type Tour } from '@/data/home'
import { TOURS_EVENTO, FICHAS_EVENTO } from '@/lib/eventos-reservables'
import { FICHAS, type FichaTour } from '@/data/tours'
import { guardarReserva, type Reserva } from '@/lib/reservas'
import { menuDeLaReserva } from '@/lib/menu-reserva'
import { useCheckout } from '@/lib/api/use-checkout'
import { sincronizarCheckout } from '@/lib/api/api'
import { ACEPTACION_INICIAL, aceptacionParaOdoo, type EstadoAceptacion } from '@/lib/aceptacion-legal'
import type { ErrorApi } from '@/lib/api/cliente'
import type { ParcheCheckout } from '@/lib/api/tipos'
import { t, tp, traducible } from '@/lib/i18n'
import { escuchaMoneda, instantaneaMoneda } from '@/lib/moneda'
import { SelectorMoneda } from '@/components/ui/selector-moneda'
import type { MetodoPago } from '@/lib/tarifas'

// Funnel de reserva (/reservar/:slug, Fase C). El widget de la ficha es el
// CONFIGURADOR (paquete · fecha · hora · personas); «Continuar» abre aquí, con
// esa config en la URL. La FRONTERA del build es el depósito: el motor de
// reservas (xpotours) sigue pendiente de decisión del cliente, así que se
// construye como PROTOTIPO de UX y el «pagar» no cobra (lo dice el paso 4).
//
// LAYOUT estilo Viator (2026-07-17, pedido de Samuel): 2 zonas — a la IZQUIERDA
// (blanca) las secciones que se rellenan en acordeón (la activa expandida, las
// hechas colapsadas con resumen + «Editar», las pendientes en gris; SeccionPaso
// abajo), a la DERECHA la tarjeta «qué estás comprando». TODA la zona derecha es
// GRIS a sangre hasta el borde del viewport y a altura completa (no solo un box
// alrededor de la card) — ver el ::after de la celda derecha. Header MÍNIMO (solo
// logo + selector de moneda, sin Header/megamenú del sitio ni topbar de
// contacto/idioma — todo eso invita a salir a mitad de un checkout). Lo que NO se
// copia de Viator: su urgencia inventada (contador de plaza, «reservado 5+
// veces»), prohibida por revision-wireframes.md §2.7. `noindex`.

// Orden de las secciones (2026-07-17, Samuel): contacto primero, luego el menú.
//
// [2026-08-07] Las secciones dejan de ser una lista fija de 4 y el paso activo
// deja de ser un ÍNDICE: ahora es un id. El motivo es que «Your menu» ya no
// existe en todos los tours (ver lib/menu-reserva.ts — Saona sirve buffet y el
// charter pasa a buffet de pinchos a partir de 21 personas), y en el charter
// puede APARECER Y DESAPARECER sin recargar, porque el nº de personas se edita
// en la tarjeta de al lado. Con índices, subir de 20 a 21 personas movía el
// flujo al paso equivocado; con ids, la numeración se recalcula sola.
// [2026-10-02] 'recogida' ya no es un paso —vive dentro de 'contacto'— pero se
// queda en el tipo: `setPaso('recogida')` puede llegar de una reserva a medias
// guardada antes de hoy, y `pasoActivo` lo reconduce a un paso que sí existe.
// Quitarlo del tipo convertiría ese caso en un acordeón sin nada abierto.
type PasoId = 'contacto' | 'menu' | 'recogida' | 'pago'
const TITULOS: Record<PasoId, string> = traducible({
  // [2026-10-02] «Contact» se queda corto desde que la recogida vive dentro:
  // el título tiene que prometer lo que hay en la sección, o quien la pliega
  // no sabe que ahí dentro eligió su hotel.
  contacto: 'Your details',
  menu: 'Your menu',
  recogida: 'Pickup',
  pago: 'Payment',
})

export function ReservarPage() {
  const { slug } = useParams()
  const [params, setParams] = useSearchParams()
  // [2026-08-26] Cambiar de moneda aquí repinta ESTA página y nada más. El
  // proveedor remonta el árbol entero cuando cambia la divisa (ver
  // `lib/proveedor-moneda.tsx`) y en mitad del checkout eso borraría el
  // formulario: fecha, personas, platos y contacto. Como aquí ningún importe
  // vive dentro de un `useMemo` —se formatean en cada render—, basta con
  // suscribirse y volver a pintar.
  useSyncExternalStore(escuchaMoneda, instantaneaMoneda, () => 'USD|0')
  // [2026-08-25] Party boat y bodas también se reservan aquí. Viven en su
  // propio registro (`data/eventos-reservables.ts`) y no en `TOURS`, que es el
  // catálogo de los cuatro tours y alimenta el grid, el megamenú y el sitemap.
  const tour =
    TOURS.find((candidato) => candidato.slug === slug) ??
    TOURS_EVENTO.find((candidato) => candidato.slug === slug)
  const ficha = slug ? FICHAS[slug] ?? FICHAS_EVENTO[slug] : undefined

  // El funnel solo existe para tours 'completo' (se venden por fecha+paquete).
  // Charter cotiza y Saona consulta → de vuelta a su ficha (o a la home).
  if (!tour || !ficha || tour.booking !== 'completo' || tour.precioLight === null) {
    return <Navigate to={slug ? `/tours/${slug}` : '/'} replace />
  }

  // Config que trae el widget en la URL; defaults sensatos si se entra directo.
  // Desde 2026-08-07 fecha y personas se pueden cambiar dentro del funnel
  // (ResumenReserva), sin volver a la ficha.
  //
  // [2026-08-25] Y desde hoy la URL NO es solo el valor inicial: es la
  // configuracion viva. Lo que se cambia aqui dentro se escribe de vuelta
  // (`onConfigurar`), porque el pedido retomado de una visita anterior se
  // corrige contra ella (`use-checkout.ts`). Lo que la pantalla pinta y lo que
  // Odoo cobra tienen que salir de la misma fuente, y esa fuente es la URL.
  const paquete: Paquete = params.get('paquete') === 'premium' ? 'premium' : 'light'
  const horarioIdx = Number(params.get('horario')) || 0
  const fechaISO = params.get('fecha')
  // [2026-08-10, conexión con Odoo] El widget manda `adultos`/`ninos`/`bebes`
  // en la URL desde la v3 y este funnel los IGNORABA: solo leía `personas`.
  // Resultado documentado en el README: los bebés que la tripulación necesita
  // para los chalecos no se guardaban en ningún sitio, y en Snorkel Lovers
  // (tarifa dual adulto 114 / niño 65) se cobraba todo a precio de adulto.
  // Ahora el desglose viaja entero al CRM y es Odoo quien pone el precio.
  const adultosUrl = Number(params.get('adultos')) || 0
  const ninosUrl = Number(params.get('ninos')) || 0
  const bebesUrl = Number(params.get('bebes')) || 0
  // [2026-09-04] Los niños al menú Premium de adulto. Igual que los bebés:
  // solo viene en la URL si se pidió en la ficha.
  const ninosPremiumUrl = params.get('ninosPremium') === '1'
  // La SUB-VARIANTE (el bote, en Saona y en el charter). El widget la manda
  // desde siempre; hasta hoy el funnel la ignoraba. Ahora hace falta: es lo que
  // decide qué carta del charter se come (3 h, 4 h o buffet de pinchos).
  const variante = params.get('variante')
  // [2026-08-18] Extras elegidos en la ficha (álbum, langosta). Llegan como
  // lista separada por comas y viajan al pedido desde el primer momento: son
  // parte del precio, así que si no llegan, la ficha y el checkout dicen
  // números distintos. Odoo los valida contra los que ofrece ESE barco.
  const addons = (params.get('addons') ?? '').split(',').filter(Boolean)
  // Mismo tope que el stepper del widget de la ficha, con la misma fórmula
  // (maxPersonasDe): antes aquí había una copia que topaba en 6 salvo tarifa
  // dual, así que un charter de 30 personas entraba al checkout como uno de 6.
  const maxPersonas = maxPersonasDe(tour, ficha, variante)
  const personas = Math.min(Math.max(Number(params.get('personas')) || 2, 1), maxPersonas)

  return (
    <FlujoReserva
      tour={tour}
      ficha={ficha}
      precioLight={tour.precioLight}
      paqueteInicial={paquete}
      varianteInicial={variante}
      personasIniciales={personas}
      maxPersonas={maxPersonas}
      horarioInicial={horarioIdx}
      fechaInicialISO={fechaISO}
      addonsIniciales={addons}
      // [2026-08-25] TODO lo que se cambia dentro del funnel vuelve a la URL.
      // La URL dejo de ser «el valor inicial» para ser la configuracion viva:
      // es de donde se leen paquete, fecha, horario y personas al montar, y
      // desde hoy tambien lo que corrige un pedido retomado que no coincida
      // (`use-checkout.ts`). Si no se escribiera aqui, recargar despues de
      // cambiar la fecha la devolveria a la de la ficha.
      onConfigurar={(cambios) => {
        const siguiente = new URLSearchParams(params)
        for (const [clave, valor] of Object.entries(cambios)) {
          if (valor === null) siguiente.delete(clave)
          else siguiente.set(clave, String(valor))
        }
        setParams(siguiente, { replace: true })
      }}
      // Si el widget no mandó desglose (el caso normal, tarifa única), todas
      // las personas son adultos: es lo que este funnel ha asumido siempre.
      adultosIniciales={Math.min(adultosUrl || personas, maxPersonas)}
      ninosIniciales={ninosUrl}
      bebesIniciales={bebesUrl}
      ninosPremiumInicial={ninosPremiumUrl}
    />
  )
}

// El estado del flujo vive aquí (no en ReservarPage) para que sus hooks nunca
// queden detrás del early-return del guard: ReservarPage garantiza tour/ficha
// válidos antes de montar este componente.
function FlujoReserva({
  tour,
  ficha,
  precioLight,
  paqueteInicial,
  varianteInicial,
  personasIniciales,
  maxPersonas,
  horarioInicial,
  fechaInicialISO,
  adultosIniciales,
  ninosIniciales,
  ninosPremiumInicial,
  bebesIniciales,
  addonsIniciales,
  onConfigurar,
}: {
  tour: Tour
  ficha: FichaTour
  precioLight: number
  paqueteInicial: Paquete
  /** Escribe en la URL lo que se cambia dentro del funnel. `null` borra. */
  onConfigurar: (cambios: Record<string, string | number | null>) => void
  /** Sub-variante (bote) elegida en el widget; null en los tours sin ellas. */
  varianteInicial: string | null
  personasIniciales: number
  maxPersonas: number
  horarioInicial: number
  fechaInicialISO: string | null
  /** Desglose por rol que manda el widget. Solo Snorkel Lovers (tarifa dual)
   *  lo usa de verdad; en el resto, `adultos` es el total. */
  adultosIniciales: number
  ninosIniciales: number
  ninosPremiumInicial: boolean
  bebesIniciales: number
  /** Slugs de los extras elegidos en la ficha. */
  addonsIniciales: string[]
}) {
  const navigate = useNavigate()

  const [paso, setPaso] = useState<PasoId>('contacto')
  // El PAQUETE también es estado desde 2026-08-07: el banner de upsell lo cambia
  // sin salir del checkout (antes había que volver a la ficha).
  const [paquete, setPaquete] = useState<Paquete>(paqueteInicial)
  const [horarioIdx, setHorarioIdx] = useState(horarioInicial)
  // [2026-12-22, Rossanna: «no me sale elegir horario» (Follow Your Dreams y Maite)] En el
  // charter cada barco tiene SUS horarios (igual que en la ficha, widget-reserva.tsx
  // `horariosActivos`); aquí se leían los generales del tour, que en el charter están vacíos:
  // el resumen decía «Horario por confirmar» y no dejaba elegir. Odoo ya recibía bien el
  // `schedule_index` (es el índice dentro de los horarios del barco).
  const horariosBarco: typeof ficha.horarios = (() => {
    const sub = (ficha.subVariantes ?? []).find((v: { id: string }) => v.id === varianteInicial) as
      | { horarios?: typeof ficha.horarios }
      | undefined
    return sub?.horarios && sub.horarios.length > 0 ? sub.horarios : ficha.horarios
  })()
  const horario = horariosBarco[horarioIdx] ?? horariosBarco[0]
  // Fecha y personas son ESTADO desde 2026-08-07 (antes: props de solo lectura
  // leídas de la URL). Cambiarlas aquí evita el viaje de vuelta a la ficha —y,
  // en el caso de la fecha, cierra un agujero: entrando directo a /book/:slug
  // se podía completar el flujo entero sin haber elegido día.
  // [2026-08-25] EL GRUPO SE GUARDA POR ROL, no como un número suelto.
  // Snorkel cobra distinto al niño y los bebés no ocupan plaza, así que
  // «personas» no es un dato: es la SUMA de adultos + niños. Guardarlo al
  // revés —un total y un desglose fijo traído de la ficha— es lo que rompía
  // el stepper del resumen: bajar el total no sabía a quién quitar.
  const [adultos, setAdultos] = useState(adultosIniciales)
  const [ninos, setNinos] = useState(ninosIniciales)
  const [bebes, setBebes] = useState(bebesIniciales)
  const personas = adultos + ninos
  const [fechaISO, setFechaISO] = useState<string | null>(fechaInicialISO)
  // Empieza SIN plato elegido (2026-07-17, Samuel): cada persona lo escoge
  // activamente en su card. «Continuar» del paso 1 se habilita al elegir todos.
  const [platos, setPlatos] = useState<string[]>(() => Array.from({ length: personasIniciales }, () => ''))
  const [recogida, setRecogida] = useState<DatosRecogida>({ hotel: '', notas: '' })
  const [contacto, setContacto] = useState<DatosContacto>({
    nombre: '',
    email: '',
    // [2026-08-25] El pais del telefono va aparte del numero: lo que se guarda
    // en la reserva es el compuesto (`telefonoDe`), nunca `contacto.telefono`.
    prefijo: PREFIJO_INICIAL,
    telefono: '',
  })
  const [celebracion, setCelebracion] = useState<DatosCelebracion>({ ocasion: null, nota: '' })
  // [27/11, Marketing] Casilla «Quiero recibir ofertas y novedades». Empieza
  // SIEMPRE sin marcar y no se guarda en el navegador: el permiso es de esta
  // visita. `consentimiento` es el trozo de parche que la lleva a Odoo, y solo
  // existe cuando está marcada (un `false` no debe parecer una baja).
  const [aceptaMarketing, setAceptaMarketing] = useState(false)
  const consentimiento = aceptaMarketing ? { consent: { marketing_optin: true } } : {}

  // ── EL PRECIO YA NO SE CALCULA AQUÍ (2026-08-10, conexión con Odoo) ──────
  //
  // Esta era la línea marcada en rojo en el README:
  //   const total = (precioLight + upgrade) * personas
  // Los cuatro tours son `booking: 'completo'`, así que los cuatro pasaban por
  // ahí, y `precioLight` del charter (75) y de Saona (184) son anclas «desde»,
  // NO tarifas por cabeza. Saona en catamarán con 30 pax: la ficha cobraba
  // US$ 1.950 (tramo de grupo) y este checkout US$ 5.520. El resumen imprimía
  // además la fórmula falsa, y ese número era el que iba a ir a Odoo.
  //
  // La decisión (que el CONTRIBUTING pedía tomar antes del primer endpoint):
  // **el cálculo pasa al backend**. Odoo implementa los cuatro modelos del
  // tarifario y es la única autoridad de precio; el front pinta lo que le
  // devuelve. Así el desvío no puede volver: no hay dos fórmulas que
  // desincronizar, hay una.
  const checkout = useCheckout({
    tour: tour.slug,
    variante: varianteInicial,
    paquete: paqueteInicial,
    ninosPremium: ninosPremiumInicial,
    pax: { adults: adultosIniciales, children: ninosIniciales, infants: bebesIniciales },
    fecha: fechaInicialISO,
    scheduleIndex: horarioInicial,
    addons: addonsIniciales,
    // Al abrir, sin efectivo: es una casilla que el cliente marca, no algo que
    // se arrastre de una visita anterior.
    descuentos: [],
  })

  const upgrade = paquete === 'premium' && ficha.upgradePremium !== null ? ficha.upgradePremium : 0
  // EL PAQUETE ELEGIDO, para estimar bien y para poder enseñarlo.
  //
  // [2026-09-01, Derick: «que el contador de personas actualice el precio
  // correctamente, solo en eventos no funciona; que se marque en el checkout
  // el paquete que se elige»] En eventos el precio NO es por cabeza: es una
  // base que cubre a doce invitados y un extra por cada uno de más. La
  // estimación de aquí abajo multiplicaba por persona y con doce pintaba
  // 7.920 en vez de 660, hasta que Odoo contestaba —y si el pedido aún no
  // existía, se quedaba así—.
  const paqueteElegido = (ficha.subVariantes ?? []).find(
    (v: { id: string }) => v.id === varianteInicial,
  ) as
    | { id: string; nombre: string; precioBase?: number | null
        extraPorInvitado?: number; paxIncluidos?: number }
    | undefined
  const esEvento = !!paqueteElegido?.precioBase
  // Mientras la primera respuesta viaja, se pinta la estimación local para que
  // el resumen no parpadee en cero. En cuanto Odoo contesta, manda Odoo.
  const estimacionLocal = esEvento
    ? (paqueteElegido!.precioBase ?? 0) +
      (paqueteElegido!.extraPorInvitado ?? 0) *
        Math.max(personas - (paqueteElegido!.paxIncluidos ?? 12), 0)
    : (precioLight + upgrade) * personas
  const total = checkout.pedido?.amounts.total ?? estimacionLocal
  const deposito = checkout.pedido?.amounts.deposit ?? Math.round(estimacionLocal * 0.25)
  const saldo = checkout.pedido?.amounts.balance ?? total - deposito

  // [2026-12-08, Sr. Fernando / Melvin, Gerencia: «añadir InitiateCheckout cuando
  // el cliente empieza una reserva»] Una vez por visita al checkout, en cuanto
  // Odoo devuelve el total real. En GTM: activador «Evento personalizado
  // begin_checkout» → Meta InitiateCheckout (value/currency) y GA4 begin_checkout.
  const checkoutMedido = useRef(false)
  const totalServidor = checkout.pedido?.amounts.total
  useEffect(() => {
    if (checkoutMedido.current || totalServidor == null) return
    checkoutMedido.current = true
    const dl = ((window as unknown as { dataLayer?: unknown[] }).dataLayer ??= [])
    dl.push({ ecommerce: null })
    dl.push({
      event: 'begin_checkout',
      value: totalServidor,
      currency: 'USD',
      ecommerce: {
        value: totalServidor,
        currency: 'USD',
        items: [{ item_id: tour.slug, item_name: tour.nombre, price: totalServidor, quantity: 1 }],
      },
    })
  }, [totalServidor, tour.slug, tour.nombre])

  // QUÉ COME ESTE GRUPO. Resuelto en un solo sitio (lib/menu-reserva.ts) a
  // partir del paquete, del bote y del aforo — los tres datos que pueden
  // cambiarlo, y los tres editables sin salir de esta pantalla.
  const menu = menuDeLaReserva({
    ficha, paquete, variante: varianteInicial, personas, addonsSeleccionados: addonsIniciales,
  })
  // El paso «Your menu» SOLO existe si hay algo que elegir. Con buffet (Saona,
  // charter de 21+) o con una carta de un plato no se le pide una decisión a
  // quien no tiene ninguna: la comida se enseña en la tarjeta de la derecha.
  const hayPasoMenu = menu?.modo === 'eleccion'
  // [2026-10-02, Marketing: «debemos reducir la cantidad de pasos necesarios
  // antes de finalizar la reserva»] FUERA EL PASO DE RECOGIDA — no los datos,
  // el PASO.
  //
  // Eran dos campos, y uno opcional: el hotel y unas notas. Un paso entero
  // —con su cabecera, su número, su resumen plegado y su botón «Continue»—
  // para pedir un desplegable. Ahora van dentro de «Your details», debajo del
  // contacto, que es la misma pregunta: quién eres y dónde te recogemos.
  //
  // Así el checkout pasa de 4 pasos a 3, y de 3 a 2 en los tours sin carta
  // (Saona, los charters de 21+), que son la mitad del catálogo. El paso que
  // no existe no se abandona.
  const pasos: PasoId[] = ['contacto', ...(hayPasoMenu ? (['menu'] as const) : []), 'pago']
  // Si el paso activo deja de existir —subir a 21 personas en el charter quita
  // el del menú— el flujo cae al siguiente que sí existe en vez de quedarse en
  // un acordeón sin ninguna sección abierta.
  const pasoActivo: PasoId = pasos.includes(paso) ? paso : 'pago'
  const indiceDe = (id: PasoId) => pasos.indexOf(id)
  const siguienteDe = (id: PasoId): PasoId => pasos[indiceDe(id) + 1] ?? 'pago'
  const estadoDe = (id: PasoId): EstadoSeccion => {
    const i = indiceDe(id)
    const activo = indiceDe(pasoActivo)
    return i < activo ? 'done' : i === activo ? 'activo' : 'pendiente'
  }

  // Cambiar el nº de personas re-dimensiona la lista de platos conservando los
  // ya elegidos. Si el grupo CRECE y el paso del menú ya estaba cerrado, el
  // flujo vuelve a él: el comensal nuevo no tiene plato y salir a pagar con un
  // menú incompleto sería una reserva que la cocina no puede preparar.
  /** Cambia el grupo por rol y arrastra todo lo que depende de él. */
  const cambiarGrupo = (parcial: { adultos?: number; ninos?: number; bebes?: number }) => {
    const a = parcial.adultos ?? adultos
    const ni = parcial.ninos ?? ninos
    const be = parcial.bebes ?? bebes
    setAdultos(a)
    setNinos(ni)
    setBebes(be)
    aplicarGrupo(a, ni, be)
  }

  /** El stepper simple de los tours sin tramos de edad: todo son adultos. */
  const cambiarPersonas = (n: number) => {
    setAdultos(n)
    aplicarGrupo(n, ninos, bebes)
  }

  function aplicarGrupo(a: number, ni: number, be: number) {
    const n = a + ni
    // [2026-10-14, la oficina: «hizo una reserva para 9 pax pero la comida la
    // dejo seleccionar para 10»] La lista se recortaba EN PANTALLA pero al
    // servidor solo iba el numero de personas: los platos que ya estaban
    // guardados (10) se quedaban en el pedido. Ahora viajan juntos.
    const platosNuevos = Array.from({ length: n }, (_, i) => platos[i] ?? '')
    setPlatos(platosNuevos)
    checkout.sincronizar({
      pax: { adults: a, children: ni, infants: be },
      ...(hayPasoMenu ? { dishes: platosNuevos } : {}),
    })
    // El desglose entero a la URL: la pantalla lee el total y el pedido lee los
    // tres carriles, y si se separan dejan de contar lo mismo.
    onConfigurar({ personas: n, adultos: a, ninos: ni, bebes: be })
    // Se recalcula con el aforo NUEVO: en el charter, crecer hasta 21 elimina
    // el paso del menú (pasa a buffet), así que devolver el flujo ahí sería
    // mandarlo a una sección que ya no existe.
    const menuNuevo = menuDeLaReserva({
      ficha, paquete, variante: varianteInicial, personas: n, addonsSeleccionados: addonsIniciales,
    })
    if (n > personas && menuNuevo?.modo === 'eleccion' && indiceDe(pasoActivo) > indiceDe('menu')) {
      setPaso('menu')
    }
  }

  // Subir a Premium desde el banner. Los platos elegidos se BORRAN porque las
  // dos cartas no comparten platos: conservarlos dejaría en la reserva nombres
  // que ya no existen en el menú que se va a cocinar. No devuelve al paso del
  // menú a la fuerza —desde 2026-08-07 elegir plato es opcional— pero el
  // resumen de ese paso vuelve a decir «Por confirmar» y el aviso del correo
  // sigue en pie, así que el visitante ve que hay algo que puede reelegir.
  const subirAPremium = () => {
    setPaquete('premium')
    setPlatos((prev) => prev.map(() => ''))
    checkout.sincronizar({ package: 'premium', dishes: [] })
    // [2026-08-25] La URL tiene que reflejarlo. Es de donde sale el paquete al
    // montar y, desde hoy, tambien lo que corrige un pedido retomado que no
    // coincida (ver `use-checkout.ts`): si se queda en `light`, recargar la
    // pagina despues de subir a Premium volveria a bajar la reserva a Light.
    // `replace` para no dejar un paso intermedio en el historial.
    onConfigurar({ paquete: 'premium' })
  }

  // "Pagar" (2026-08-10: ya hay backend).
  //
  // El comentario que había aquí anticipaba exactamente esto:
  // «cuando exista backend, este handler será `await api.createReserva(...)` y
  //  la nav se hace con el código que devuelva el server». Es lo que hace.
  //
  // Con un matiz que es EL REQUISITO del proyecto: la reserva no se crea aquí.
  // Ya existe en Odoo desde que se abrió esta pantalla, en estado *Pending*, y
  // este handler solo la cierra. Por eso una reserva que no se termina, o un
  // pago que se rechaza, no desaparecen: quedan registrados como pendientes y
  // el equipo los ve en «Web Orders → Unpaid / abandoned».
  /** Disparador del cobro que publica `PasoPago`. Lo usa la barra móvil. */
  const lanzarPago = useRef<(() => void) | null>(null)
  // [2026-08-31] EL 5% POR PAGAR EN EFECTIVO, ELEGIBLE EN EL CHECKOUT.
  //
  // Derick: «el cash discount tambien en el proceso de checkout... y que se
  // aplique de la misma forma que en odoo». Existia como promesa —el chip de
  // «ahorra hasta 15%» y el bloque «Como pagar menos»— pero no habia forma de
  // elegirlo: `descuentos` era un parametro del cliente de API que nadie
  // rellenaba nunca.
  //
  // El importe NO se calcula aqui: se manda la eleccion al servidor y el se
  // encarga, con la misma cuenta que el CRM (5% sobre el SALDO, no sobre el
  // total, porque el deposito ya entro por tarjeta).
  const [pagaEnEfectivo, setPagaEnEfectivo] = useState(false)
  // [2026-09-01, fusion con Samuel] «Como se paga» ya era una decision de este
  // checkout: esta casilla, que sincroniza `discounts: ['efectivo']` con Odoo.
  // Su reparto local (`desglosePago`) no se usa —el importe lo pone el
  // servidor— pero si su idea de que la pantalla entera cambie con la
  // eleccion, y para eso basta con traducir la casilla a su vocabulario.
  const metodoPago: MetodoPago = pagaEnEfectivo ? 'efectivo' : 'tarjeta'
  const [pagando, setPagando] = useState(false)
  // Stripe cobra dentro de su formulario; aquí solo se sabe que está en ello,
  // para que la barra móvil gire y no se pueda pulsar dos veces.
  const [estadoPago, setEstadoPago] = useState({ procesando: false, puedePagar: false })
  const pagandoStripe = estadoPago.procesando
  const [errorPago, setErrorPago] = useState<string | null>(null)
  // [2026-10-30, anexo HAA-LEG-002] Las dos casillas del último paso. Empiezan
  // SIEMPRE sin marcar —también al volver de PayPal o recargar—: la aceptación
  // es de esta visita y no se guarda en el navegador.
  const [aceptacion, setAceptacion] = useState<EstadoAceptacion>(ACEPTACION_INICIAL)

  // La constancia de aceptación va a Odoo ANTES de crear el cobro (apartado D:
  // «prueba de que aceptó antes de pagar»). Va en un `sync` PROPIO y no dentro
  // de `datosDelFormulario()` a propósito: `legal_acceptance` es un campo nuevo
  // y, si el Odoo de producción todavía validara los campos y lo rechazara, ese
  // rechazo se llevaría por delante el guardado del contacto y la fecha, y
  // Odoo cobraría con datos viejos. Así, lo peor que pasa es que esta
  // constancia no se guarde; el pago sigue. Por la misma razón no pasa por
  // `checkout.sincronizar`, que pintaría su error en la banda de arriba.
  const enviarAceptacion = async () => {
    const legal_acceptance = aceptacionParaOdoo(aceptacion)
    if (!legal_acceptance || !checkout.codigo || !checkout.token) return
    try {
      await sincronizarCheckout(checkout.codigo, checkout.token, { legal_acceptance })
    } catch {
      // Sin ruido para el visitante: ver arriba. Derick lo ve en PARA-DERICK.md §4.
    }
  }

  // [2026-08-14] AQUÍ SE COBRA DE VERDAD. Lo que había antes creaba el intento
  // de cobro en Stripe y navegaba a «Gracias» sin confirmarlo nunca: el
  // PaymentIntent se quedaba en `requires_payment_method`, o sea que la pantalla
  // decía «reserva confirmada» y no se había movido un dólar. Ahora se replican
  // los dos caminos del checkout de Eclipse (form_checkout.html):
  //
  //   TARJETA → crear intento · confirmarlo con Stripe.js · avisar a Odoo.
  //   PAYPAL  → crear la orden · irse a PayPal. La captura ocurre al volver, en
  //             «Gracias», porque el navegador se va de esta página.
  //
  // El importe no viaja en ningún caso: lo pone el servidor.
  //
  // [2026-09-14, pedido del cliente: Apple Pay / Google Pay / Link / Cash App]
  // El camino de Stripe cambia de dueño. Antes este handler montaba la tarjeta
  // y llamaba a `confirmCardPayment` (solo tarjeta). Ahora el formulario de
  // Stripe (components/pagos/formulario-stripe.tsx) tiene los Elements y es
  // quien confirma —tarjeta, wallet o Cash App—; de aquí solo salen las tres
  // piezas que necesita: crear el intento (`enlaceStripe.obtenerSecreto`,
  // que sincroniza y pide el PaymentIntent igual que antes), a dónde volver si
  // el método se lleva el navegador, y qué hacer al terminar. PayPal sigue
  // aquí tal cual.
  const codigoPedido = checkout.codigo ?? ''
  const rutaGracias = `/book/${tour.slug}/thank-you?codigo=${codigoPedido}`

  const handlePagar = async (datos: DatosPago) => {
    if (pagando || datos.metodo !== 'paypal') return
    setPagando(true)
    setErrorPago(null)

    try {
      // Se ESPERA de verdad: `sincronizar` devuelve promesa desde el 2026-08-18
      // (antes era void y este `await` no esperaba a nada, así que el guardado
      // y el cobro salían a la vez). Odoo cobra con lo que tenga guardado.
      await checkout.sincronizar(datosDelFormulario(), true)
      await enviarAceptacion()
      const intento = await checkout.pagar({ proveedor: 'paypal' })
      if (!intento.approve_url) throw new Error(t('PayPal did not return an approval link.'))
      // La copia local se guarda ANTES de salir del sitio: al volver, la
      // pantalla de gracias pinta al instante mientras se captura el cobro.
      guardarReserva(reservaLocal(codigoPedido))
      window.location.assign(intento.approve_url)
    } catch (error) {
      // Falta configurar la pasarela en Odoo (503) o el cobro no se pudo
      // iniciar. La reserva SIGUE registrada como pendiente, así que se avisa
      // sin perderla y el equipo puede rematarla por teléfono.
      setErrorPago(error instanceof Error ? error.message : t('Payment could not be started.'))
      setPagando(false)
    }
  }

  const enlaceStripe: EnlaceStripe = {
    facturacion: {
      nombre: contacto.nombre.trim(),
      email: contacto.email.trim() || undefined,
      telefono: telefonoDe(contacto) || undefined,
      pais: contacto.prefijo ? contacto.prefijo.toUpperCase() : undefined,
    },
    obtenerSecreto: async () => {
      setErrorPago(null)
      await checkout.sincronizar(datosDelFormulario(), true)
      await enviarAceptacion()
      const intento = await checkout.pagar({ proveedor: 'stripe' })
      return { client_secret: intento.client_secret, amount: intento.amount }
    },
    returnUrl: `${window.location.origin}${rutaGracias}`,
    antesDeConfirmar: () => guardarReserva(reservaLocal(codigoPedido)),
    onPagado: async (paymentIntentId) => {
      // Odoo vuelve a preguntarle a Stripe: no se fía de lo que diga el
      // navegador. Si esto falla, el pago está hecho igual y el webhook lo
      // cerrará — por eso no se trata como un fallo de cobro.
      try {
        await checkout.confirmar({ paymentIntentId })
      } catch {
        // Sin ruido: el estado real llega por webhook.
      }
      guardarReserva(reservaLocal(codigoPedido))
      navigate(rutaGracias)
    },
    // Tarjeta rechazada, wallet cancelado, etc.: NO es un error de la
    // aplicación. El pedido queda en Odoo como «Payment failed» con el motivo
    // real (lo escribe el webhook) y el visitante puede reintentar sin perder
    // nada.
    onError: (mensaje) => setErrorPago(mensaje),
  }

  /** Todo lo que el visitante ha rellenado, en el formato de la API. */
  const datosDelFormulario = () => ({
    step: 'payment' as const,
    date: fechaISO,
    schedule_index: horarioIdx,
    package: paquete,
    contact: {
      ...partesDelNombre(contacto.nombre),
      email: contacto.email.trim(),
      phone: telefonoDe(contacto),
    },
    pickup: { hotel: recogida.hotel.trim(), notes: recogida.notas.trim() },
    dishes: hayPasoMenu ? platos : [],
    addons: addonsIniciales,
    ...(ficha.transportePrivado ? { private_transport: transportePrivado } : {}),
    // Lo decide el servidor: aqui solo se dice que el cliente lo eligio.
    discounts: pagaEnEfectivo ? ['efectivo'] : [],
    ...(celebracion.ocasion && celebracion.ocasion !== 'ninguna'
      ? { occasion: celebracion.ocasion, occasion_note: celebracion.nota.trim() }
      : {}),
    ...consentimiento,
  })

  // Copia local de la reserva. Ya NO es el almacén —la buena está en Odoo— pero
  // se conserva como caché para que «Gracias» pinte al instante, sin esperar a
  // la red, con el menú y los horarios que solo existen en `data/tours.ts`.
  const reservaLocal = (codigo: string): Reserva => {
    const reserva: Reserva = {
      codigo,
      slug: tour.slug,
      tour: {
        nombre: tour.nombre,
        audienciaChip: tour.audienciaChip,
        duracionCorta: tour.duracionCorta,
        maxPax: tour.maxPax,
        precioLight: tour.precioLight,
      },
      ficha: {
        menuLight: ficha.menuLight,
        menuPremium: ficha.menuPremium,
        // [2026-08-07] Los 3 campos nuevos son lo que necesita el resolutor de
        // menú (lib/menu-reserva.ts) para contestar lo MISMO en «Gracias» y en
        // «Mi reserva» que aquí: sin ellos, esas pantallas volvían a caer en
        // menuLight/menuPremium —vacíos en Saona y en el charter— y pintaban un
        // menú inexistente que además se podía «editar».
        menuBuffet: ficha.menuBuffet,
        menuCharter: ficha.menuCharter,
        subVariantes: ficha.subVariantes,
        // [2026-09-22] Sin esto, «Gracias» y «Mi reserva» no pueden saber si
        // el charter llevaba la comida opcional contratada o no, y volvían a
        // ofrecer plato en reservas sin comida. Ver lib/menu-reserva.ts.
        addOns: ficha.addOns,
        horarios: horariosBarco,
        upgradePremium: ficha.upgradePremium,
      },
      paquete,
      variante: varianteInicial ?? undefined,
      personas,
      horarioIdx,
      fechaISO: fechaISO ?? new Date().toISOString().slice(0, 10),
      // Sin elección de plato (buffet), la lista va VACÍA en vez de con N
      // huecos: no hay nada pendiente de confirmar y las pantallas de después
      // no deben pedirlo.
      platos: hayPasoMenu ? platos : [],
      recogida: { hotel: recogida.hotel.trim(), notas: recogida.notas.trim() },
      contacto: {
        nombre: contacto.nombre.trim(),
        email: contacto.email.trim(),
        telefono: telefonoDe(contacto),
      },
      // Solo viaja si hay algo que celebrar: `ninguna` es una respuesta válida
      // en pantalla, pero guardarla no aporta nada a la tripulación.
      ...(celebracion.ocasion && celebracion.ocasion !== 'ninguna'
        ? { celebracion: { ocasion: celebracion.ocasion, nota: celebracion.nota.trim() } }
        : {}),
      // [2026-09-01] `total` ya es el importe DESPUÉS del descuento por pagar en
      // efectivo, si se eligió. Se guarda además el método y lo que rebajó, para
      // que «Gracias» y «Mi reserva» puedan explicar el número en vez de
      // enseñarlo a secas.
      // ⚠️ [2026-10-30, Samuel: seguir el PDF HAA-LEG-002 §6, «para confirmar la reserva se paga un depósito»] Lo que seguía aquí —«una reserva en efectivo llega SIN depósito
      // cobrado»— no era verdad: el cobro sale por `lanzar` (paso-pago.tsx) con
      // `deposito`, y Odoo cotiza el mismo depósito con o sin efectivo
      // (comprobado en /quote: 47,03 en los dos casos; el 5 % cae sobre el saldo).
      metodoPago,
      descuentoEfectivo: checkout.pedido?.quote?.cash_discount ?? 0,
      total,
      deposito,
      saldo,
      fechaCreacionISO: new Date().toISOString(),
    }
    return reserva
  }

  // [2026-08-21, auditoría móvil] LA ACCIÓN DEL PASO ACTIVO, EN UN SOLO SITIO.
  // Hasta hoy cada sección se traía su propio botón dentro del acordeón, y en
  // móvil eso significaba que el botón se iba de pantalla en cuanto la sección
  // crecía (el paso de contacto mide ~1.100px con las píldoras de celebración
  // abiertas). Describir aquí el CTA —texto, si está habilitado y qué hace—
  // permite que la barra fija de abajo lo lleve sin duplicar ninguna regla:
  // los botones de dentro y el de la barra leen EXACTAMENTE lo mismo, así que
  // no pueden desincronizarse.
  // [2026-09-01] AL PASAR DE PASO SE GUARDA LO QUE SE ACABA DE RELLENAR.
  //
  // Derick: «el cliente no se guarda cuando deja la reserva a medias: se guarda
  // la info de la reserva, pero no el nombre ni email, ni nada». Y era cierto,
  // pero el fallo estaba AQUI, no en Odoo: el servidor guarda el contacto en
  // cuanto se lo mandan —comprobado creando un pedido y sincronizando—, solo
  // que el front no se lo mandaba hasta pulsar «Pagar».
  //
  // Resultado: una reserva abandonada llegaba a la oficina con fecha, horario y
  // personas… y un cliente llamado «Guest HSP-1234-5678». Justo lo que hace
  // falta para recuperarla —nombre, correo, telefono— era lo unico que faltaba.
  //
  // Ahora cada «Continuar» manda su paso. No se espera al final ni se sincroniza
  // en cada tecla: se guarda cuando la persona da por bueno lo que escribio.
  const guardaYAvanza = (paso: PasoId, datos: ParcheCheckout) => {
    checkout.sincronizar(datos)
    setPaso(siguienteDe(paso))
  }

  // [2026-12-05, Melvin: «en /book (iPhone) el botón fijo Continue aparece gris y al
  // tocarlo no pasa nada; el formulario está 2 pantallas más abajo… de 5 clientes de los
  // anuncios, ninguno dejó su correo»] Con datos sin rellenar, «Continue» ya no está
  // muerto: lleva al primer campo que falta, lo enfoca y lo marca en coral.
  const llevarAlQueFalta = () => {
    const sec = document.getElementById('paso-contacto')
    if (!sec) return
    const candidatos: Array<Element | null> = [
      // En el orden en que salen en pantalla: el correo va antes que el nombre.
      contacto.email.trim() === '' ? sec.querySelector('input[type="email"]') : null,
      !nombreCompletoValido(contacto.nombre) ? sec.querySelector('input[autocomplete="name"]') : null,
      recogida.hotel.trim() === ''
        ? sec.querySelector('[data-campo="hotel"] input, [data-campo="hotel"] button')
        : null,
    ]
    const el = (candidatos.find(Boolean) as HTMLElement | undefined) ?? sec
    const suave = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ block: 'center', behavior: suave ? 'smooth' : 'auto' })
    window.setTimeout(() => (el as HTMLElement).focus?.({ preventScroll: true }), suave ? 400 : 0)
    const marca = el.closest('[data-campo="hotel"]') ?? el
    marca.classList.add('ring-2', 'ring-coral', 'rounded-lg')
    window.setTimeout(() => marca.classList.remove('ring-2', 'ring-coral', 'rounded-lg'), 2500)
  }

  const ctaPaso: {
    texto: string
    habilitado: boolean
    accion: () => void
    cargando?: boolean
    /** Si existe, el botón no se apaga: con datos a medias hace esto en vez de nada. */
    alFaltar?: () => void
  } =
    pasoActivo === 'contacto'
      ? {
          texto: 'Continue',
          alFaltar: llevarAlQueFalta,
          habilitado:
            nombreCompletoValido(contacto.nombre) &&
            contacto.email.trim() !== '' &&
            recogida.hotel.trim() !== '',
          accion: () => {
            // Dos parches, no uno: `sincronizar` los acumula, y el back escribe
            // solo los campos que recibe. Mandarlos juntos en un `step` que no
            // existe haría que el servidor ignorara la mitad.
            checkout.sincronizar({
              step: 'pickup',
              pickup: { hotel: recogida.hotel.trim(), notes: recogida.notas.trim() },
            })
            guardaYAvanza('contacto', {
              step: 'contact',
              contact: {
                ...partesDelNombre(contacto.nombre),
                email: contacto.email.trim(),
                phone: telefonoDe(contacto),
              },
              ...consentimiento,
            })
          },
        }
      : pasoActivo === 'menu'
        ? {
            // Mismo copy que el botón de dentro: el menú dejó de ser obligatorio
            // (2026-08-07), pero el texto tiene que decir que se avanza sin
            // haber elegido — si no, se avanza creyendo que ya está hecho.
            texto: platos.every((p) => p) ? 'Continue' : 'Continue and pick the menu later',
            habilitado: true,
            accion: () =>
              guardaYAvanza('menu', { step: 'menu', dishes: hayPasoMenu ? platos : [] }),
          }
        : {
              // [2026-10-30, Samuel: seguir el PDF HAA-LEG-002 §6, «para confirmar la reserva se paga un depósito»]
              // Con la casilla de efectivo marcada también se cobra el depósito
              // con tarjeta (lo cobra `lanzar`, que no mira el método), así que
              // el botón dice lo mismo en los dos caminos. Antes decía «Confirm
              // booking», como si no se cobrara nada.
              texto: `${t('Pay deposit')} · ${formatoDinero(deposito)}`,
              // [2026-09-14] Y solo cuando el paso de pago dice que se puede:
              // con Payment Element, «Pay» con la tarjeta a medias solo
              // devuelve un error de Stripe; mejor no dejar pulsar.
              habilitado: fechaISO !== null && !pagando && !pagandoStripe && estadoPago.puedePagar,
              // El cobro tarda: crear el intento en Odoo, confirmarlo con
              // Stripe y avisar de vuelta. La barra lo enseña girando.
              cargando: pagando || pagandoStripe,
              // [2026-08-25] NO es `handlePagar`: ese pide los datos de la
              // tarjeta y la barra no los tiene (vive fuera del paso de pago).
              // Se dispara el mismo `lanzar` que el botón de dentro, que sí
              // los reúne. Ver `registraLanzar` en paso-pago.tsx.
              accion: () => lanzarPago.current?.(),
            }

  // [2026-08-21, auditoría móvil] AL AVANZAR, LLEVAR AL PASO NUEVO. Pulsar
  // «Continuar» abría la sección siguiente pero dejaba el scroll donde estaba:
  // en móvil el acordeón recién abierto nacía por debajo del borde inferior de
  // la pantalla, así que la respuesta visible al clic era que la sección de
  // arriba se plegaba y no pasaba nada más. Ahora el paso nuevo sube al borde
  // superior.
  //
  // ⚠️ Se guarda EL PASO ANTERIOR, no un booleano de «primer render». Con un
  // booleano esto se rompe en desarrollo: `StrictMode` (main.tsx) monta y
  // ejecuta los efectos DOS VECES, así que la primera pasada gastaba el flag y
  // la segunda scrolleaba — al abrir el checkout la página aparecía ya bajada
  // al paso 1, tapando justo la tarjeta del resumen que en móvil se pone la
  // primera a propósito. Comparando el valor no hay nada que gastar: si el
  // paso no ha cambiado, no se scrollea, se ejecute el efecto las veces que se
  // ejecute.
  const pasoPrevio = useRef(pasoActivo)
  useEffect(() => {
    if (pasoPrevio.current === pasoActivo) return
    pasoPrevio.current = pasoActivo
    document.getElementById(`paso-${pasoActivo}`)?.scrollIntoView({
      block: 'start',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  }, [pasoActivo])

  // La FECHA ya la pinta el propio campo de calendario del resumen (con su hora
  // de salida), así que esta línea solo añade lo que allí no cabe: el regreso.
  const horarioTxt = horario
    ? horario.regreso
      ? tp('Departure {salida} · back at {vuelta}', { salida: horario.hora, vuelta: horario.regreso })
      : tp('Departure {salida}', { salida: horario.hora })
    : t('Schedule to be confirmed')

  // Igual que la fecha y el horario: se guarda al momento. Si esperara al
  // volcado final, el resumen enseñaria el total sin descuento hasta el segundo
  // antes de cobrar, que es justo cuando nadie quiere sorpresas.
  const cambiarEfectivo = (activo: boolean) => {
    setPagaEnEfectivo(activo)
    checkout.sincronizar({ discounts: activo ? ['efectivo'] : [] })
  }

  // [2026-10-17, Gerencia: «es demasiado confuso… el cliente no completó la
  // reserva»] El pedido guardado puede traer ya el efectivo de una visita
  // anterior y la casilla arrancaba en «tarjeta»: el resumen restaba el 5% en
  // el total Y ADEMAS prometia otro 5% en efectivo (648 arriba, «baja a 487»
  // abajo). La casilla sigue a lo que dice el servidor.
  const efectivoEnServidor = !!checkout.pedido?.quote?.discounts?.some(
    (d) => d.granted && d.id === 'efectivo',
  )
  useEffect(() => {
    if (efectivoEnServidor && !pagaEnEfectivo) setPagaEnEfectivo(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [efectivoEnServidor])

  // [2026-11-19, Sr. Fernando, Gerencia] TRANSPORTE PRIVADO ida y vuelta
  // (Caribbean Escape y Coral Quest). Una casilla en la recogida; el importe
  // —según la zona del hotel— y el depósito —que lo lleva entero— los pone
  // Odoo. Viaja con el hotel para que la cotización use la zona de AHORA.
  const [transportePrivado, setTransportePrivado] = useState(false)
  const transporteEnServidor = !!checkout.pedido?.private_transport
  useEffect(() => {
    if (transporteEnServidor && !transportePrivado) setTransportePrivado(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transporteEnServidor])
  const cambiarTransportePrivado = (quiere: boolean) => {
    setTransportePrivado(quiere)
    checkout.sincronizar({
      step: 'pickup',
      pickup: { hotel: recogida.hotel.trim(), notes: recogida.notas.trim() },
      private_transport: quiere,
    })
  }
  const cambiarRecogida = (parcial: Partial<DatosRecogida>) => {
    setRecogida((r) => ({ ...r, ...parcial }))
    // Con el transporte privado marcado, otro hotel puede ser otra zona y
    // otro precio: se recotiza al momento, no al pulsar «Continue».
    if (transportePrivado && parcial.hotel !== undefined) {
      checkout.sincronizar({
        step: 'pickup',
        pickup: { hotel: parcial.hotel.trim(), notes: recogida.notas.trim() },
      })
    }
  }

  const cambiarPlato = (persona: number, plato: string) =>
    setPlatos((prev) => prev.map((p, i) => (i === persona ? plato : p)))

  // [2026-08-18] La fecha y el horario también se guardan al cambiarlos. Antes
  // solo viajaban en el volcado final del pago, así que el total de la tarjeta
  // se quedaba con el de la fecha vieja (los descuentos por anticipación
  // dependen del día) y el aviso de aforo no se enteraba de nada hasta pagar.
  const cambiarFecha = (iso: string | null) => {
    setFechaISO(iso)
    checkout.sincronizar({ date: iso })
    onConfigurar({ fecha: iso })
  }

  const cambiarHorario = (idx: number) => {
    setHorarioIdx(idx)
    checkout.sincronizar({ schedule_index: idx })
    onConfigurar({ horario: idx })
  }

  return (
    // overflow-x-clip: recorta el ::after w-screen de la zona gris sin volverse
    // contenedor de scroll (a diferencia de overflow-hidden), así el sticky de
    // la derecha sigue funcionando.
    // [2026-08-21, auditoría móvil] pb reservado para BarraMovilReserva, con
    // la misma fórmula que el resto del sitio: el hueco crece con la zona
    // segura del iPhone, o el pie del checkout queda debajo de la barra.
    <div className="flex min-h-screen flex-col overflow-x-clip bg-papel pb-[calc(4.5rem+env(safe-area-inset-bottom))] lg:pb-0">
      <Meta
        titulo={`Book · ${tour.nombre}`}
        descripcion={`Set up your ${tour.nombre}: pick each guest’s dish, the pickup and confirm with just a 25% deposit.`}
        ruta={`/book/${tour.slug}`}
        indexable={false}
      />

      {/* Header MÍNIMO estilo Viator: logo (a la home) + selector de moneda. */}
      <header className="border-b border-linea">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3 sm:px-8">
          <Link to="/" aria-label={t('Hispaniola Aquatic Adventures home')}>
            <Logo compacto />
          </Link>
          <div className="flex items-center gap-3">
          {/* [2026-08-19] El idioma SÍ entra en el funnel. El Topbar no se
              pinta aquí a propósito (nada de distracciones mientras se paga),
              pero el idioma no es una distracción: quien no entiende «Pick-up
              point» abandona el pago, no lo pospone.

              [2026-08-26] Y la moneda tampoco. Hasta hoy esto era un <button>
              con la palabra «USD» que no abría nada, mientras el selector real
              vivía en el pie —que aquí no se pinta—: de ahí el «el cambio de
              monedas en el checkout no funciona». El resumen sigue diciendo el
              importe exacto en dólares que se va a cobrar. */}
          {/* [2026-10-03, Derick: «déjame la web en inglés solamente»] Aquí vivía el selector de idioma. */}
          <SelectorMoneda />
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Grid de 2 zonas. Sin `items-start`: las celdas se ESTIRAN a la misma
            altura (la del formulario, más largo), así el gris de la derecha
            llega hasta abajo. La celda derecha lleva bg gris + un ::after que lo
            extiende w-screen hasta el borde del viewport (recortado por el
            overflow-x-clip de arriba) — «todo el lado derecho gris», no un box. */}
        <div className="mx-auto grid max-w-6xl grid-cols-1 lg:grid-cols-[minmax(0,1fr)_var(--spacing-ficha-widget)]">
          {/* IZQUIERDA (blanca): cabecera + secciones */}
          <div className="px-5 py-8 sm:px-8 sm:py-10">
            <h1 className="sr-only">{t('Complete your booking:')}{' '}{tour.nombre}</h1>

            {/* [2026-08-18] ESTADO DE LA CONEXIÓN CON ODOO. Hasta hoy el funnel
                solo leía `checkout.pedido` y se pintaba idéntico con el backend
                caído: se rellenaba todo, se veía un precio estimado y el fallo
                aparecía al pulsar «Pay deposit», con un mensaje genérico. Peor
                aún, sin pedido en Odoo la reserva NO queda registrada, que es
                justo lo que el proyecto promete que no puede pasar. Ahora se
                dice arriba del todo, antes de escribir el primer campo. */}
            <BandaEstado
              cargando={checkout.cargando}
              error={checkout.error}
              aforoOk={checkout.aforoOk}
            />

            <div className="flex flex-col gap-4">
              <SeccionPaso
                id="contacto"
                numero={indiceDe('contacto') + 1}
                titulo={TITULOS.contacto}
                estado={estadoDe('contacto')}
                onEditar={() => setPaso('contacto')}
                resumen={
                  <>
                    <p>
                      <span className="font-medium text-navy">
                        {contacto.nombre.trim() || '—'}
                      </span>
                      {contacto.email ? ` · ${contacto.email}` : ''}
                      {contacto.telefono ? ` · ${telefonoDe(contacto)}` : ''}
                    </p>
                    {/* [2026-10-02] La recogida vive aquí dentro, así que
                        también tiene que salir en el resumen plegado: si no,
                        se pliega la sección y el hotel elegido desaparece de
                        la pantalla hasta la de gracias. */}
                    {recogida.hotel.trim() ? (
                      <p className="mt-0.5">
                        <span className="text-navy-soft">{t('Pickup')}:</span>{' '}
                        <span className="font-medium text-navy">{recogida.hotel.trim()}</span>
                      </p>
                    ) : null}
                    {etiquetaOcasion(celebracion.ocasion) ? (
                      <p className="mt-0.5 text-coral">
                        {etiquetaOcasion(celebracion.ocasion)}
                        {celebracion.nota.trim() ? ` · ${celebracion.nota.trim()}` : ''}
                      </p>
                    ) : null}
                  </>
                }
              >
                <PasoContacto
                  datos={contacto}
                  onCambio={(parcial) => setContacto((c) => ({ ...c, ...parcial }))}
                  // [2026-09-25, auditoria CRO] El email y el telefono se
                  // guardan al salir del campo, sin esperar a «Continue».
                  // Antes, quien escribia su correo y se iba dejaba un pedido
                  // con precio y sin forma de contactarle: 56 de 65 pedidos sin
                  // completar en una semana, 37.802 US$, eran anonimos.
                  //
                  // Solo viaja el dato que se acaba de escribir. El backend
                  // escribe unicamente los campos que recibe, asi que esto no
                  // pisa el nombre ni nada de lo demas.
                  onGuardarContacto={(parcial) =>
                    checkout.sincronizar({ step: 'contact', contact: parcial })
                  }
                  celebracion={celebracion}
                  onCambioCelebracion={(parcial) => setCelebracion((c) => ({ ...c, ...parcial }))}
                  aceptaMarketing={aceptaMarketing}
                  // [27/11, Marketing] Al marcarla se guarda ya (si aún no hay
                  // email, Odoo la aplica cuando llegue: también viaja con
                  // «Continue» y con el pago). Desmarcar no manda nada.
                  onCambioMarketing={(acepta) => {
                    setAceptaMarketing(acepta)
                    if (acepta) checkout.sincronizar({ step: 'contact', consent: { marketing_optin: true } })
                  }}
                />
                {/* [2026-10-02, Marketing: «reducir la cantidad de pasos»]
                    La recogida ya no es un paso: son dos campos más de esta
                    misma sección, separados por una línea. Es la misma
                    pregunta —quién eres y dónde te recogemos— y pedirla en dos
                    pantallas era cobrar un clic por cada desplegable. */}
                <div className="mt-6 border-t border-linea pt-6">
                  <PasoRecogida
                    datos={recogida}
                    onCambio={cambiarRecogida}
                    horaSalida={horario?.hora ?? null}
                    transportePrivado={ficha.transportePrivado}
                    conTransportePrivado={transportePrivado}
                    onTransportePrivado={cambiarTransportePrivado}
                    importeTransportePrivado={checkout.pedido?.quote?.private_transport?.amount ?? null}
                  />
                </div>
                <Continuar
                  alFaltar={llevarAlQueFalta}
                  habilitado={
                    nombreCompletoValido(contacto.nombre) &&
                    contacto.email.trim() !== '' &&
                    recogida.hotel.trim() !== ''
                  }
                  onClick={() => {
                    // La recogida va en su propio parche: el back enruta por
                    // `step` y escribe solo lo que le llega, así que meterla
                    // dentro del de contacto la perdería por el camino.
                    checkout.sincronizar({
                      step: 'pickup',
                      pickup: { hotel: recogida.hotel.trim(), notes: recogida.notas.trim() },
                    })
                    checkout.sincronizar({
                      step: 'contact',
                      contact: {
                        ...partesDelNombre(contacto.nombre),
                        email: contacto.email.trim(),
                        phone: telefonoDe(contacto),
                      },
                      ...(celebracion.ocasion && celebracion.ocasion !== 'ninguna'
                        ? { occasion: celebracion.ocasion, occasion_note: celebracion.nota.trim() }
                        : {}),
                      ...consentimiento,
                    })
                    setPaso(siguienteDe('contacto'))
                  }}
                />
              </SeccionPaso>

              {/* El paso del menú SOLO se monta si hay platos que elegir. Sin
                  él la numeración se recorre sola (los índices salen de
                  `pasos`), que es justo lo que arregla el bug de Saona: antes
                  aparecía un paso 2 con la rejilla vacía. */}
              {hayPasoMenu && menu ? (
                <SeccionPaso
                  id="menu"
                  numero={indiceDe('menu') + 1}
                  titulo={TITULOS.menu}
                  estado={estadoDe('menu')}
                  onEditar={() => setPaso('menu')}
                  resumen={
                    <ul className="flex flex-col gap-0.5">
                      {platos.map((p, i) => (
                        <li key={i}>
                          <span className="text-navy-soft">{t('Guest')}{' '}{i + 1}:</span>{' '}
                          {p ? (
                            <span className="font-medium text-navy">{p}</span>
                          ) : (
                            <span className="text-navy-soft">{t('to be confirmed by email')}</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  }
                >
                  <PasoMenu menu={menu} seleccion={platos} onCambio={cambiarPlato} />
                  {/* Siempre habilitado (2026-08-07): el menú dejó de ser un
                      requisito para reservar. El botón cambia de texto para que
                      nadie avance creyendo que ya eligió. */}
                  <Continuar
                    habilitado
                    texto={platos.every((p) => p) ? t('Continue') : t('Continue and pick the menu later')}
                    onClick={() => {
                      // Los platos van POR COMENSAL, no agregados: la cocina no
                      // necesita «3 mariscos», necesita saber que el invitado 2
                      // come marisco.
                      checkout.sincronizar({ step: 'menu', dishes: platos })
                      setPaso(siguienteDe('menu'))
                    }}
                  />
                </SeccionPaso>
              ) : null}

              <SeccionPaso id="pago" numero={indiceDe('pago') + 1} titulo={TITULOS.pago} estado={estadoDe('pago')}>
                <PasoPago
                  deposito={deposito}
                  porcentajeDeposito={checkout.pedido?.quote?.deposit_pct}
                  saldo={saldo}
                  pedidoListo={checkout.pedido !== null}
                  fechaElegida={fechaISO !== null}
                  onPagar={handlePagar}
                  stripe={enlaceStripe}
                  onEstadoPago={setEstadoPago}
                  registraLanzar={(fn) => { lanzarPago.current = fn }}
                  procesando={pagando}
                  error={errorPago}
                  pagaEnEfectivo={pagaEnEfectivo}
                  onEfectivoChange={cambiarEfectivo}
                  aceptacion={aceptacion}
                  onAceptacionChange={setAceptacion}
                />
              </SeccionPaso>
            </div>
          </div>

          {/* DERECHA: zona GRIS a sangre (bg + ::after w-screen), altura completa.
              En MÓVIL va PRIMERA (order-first): ahí no hay dos columnas, y con la
              tarjeta al final el visitante rellenaba el formulario entero sin ver
              qué compra, cuánto paga hoy ni el stepper de personas que ahora vive
              dentro. En desktop no cambia nada (lg:order-none). */}
          <div className="relative order-first bg-fondo-ficha px-5 py-8 sm:px-8 sm:py-10 lg:order-none lg:after:absolute lg:after:inset-y-0 lg:after:left-full lg:after:w-screen lg:after:bg-fondo-ficha lg:after:content-['']">
            {/* [2026-08-21, auditoría móvil] `flex flex-col` + `order` para poder
                INVERTIR el orden en móvil sin tocar el desktop. En desktop el
                banner va arriba de la tarjeta, como pidió Samuel el 2026-08-07.
                En móvil esa misma pila hacía que lo PRIMERO de todo el checkout
                fuese un upsell negro a pantalla completa (medido: 550px, más de
                media pantalla de un iPhone) — se pedía subir de plan antes de
                haber visto qué se compra ni cuánto vale. Con el orden invertido
                se lee en el orden natural: esto es lo que llevas, esto cuesta,
                ¿lo quieres mejor? El banner sigue estando por encima del
                formulario, que es lo que importa para que se vea. */}
            <div className="flex flex-col lg:sticky lg:top-6">
              {/* Banner de upgrade ARRIBA de la tarjeta (2026-08-07, pedido de
                  Samuel). Solo con Light elegido y solo si el tour publica
                  upgrade y ventajas — en Premium desaparece porque ya no hay
                  nada que ofrecer, igual que la caja del widget de la ficha. */}
              {paquete === 'light' && ficha.upgradePremium !== null && ficha.ventajasPremium?.length ? (
                <BannerPremium
                  className="order-2 mt-4 lg:order-none lg:mt-0"
                  upgrade={ficha.upgradePremium}
                  personas={personas}
                  totalActual={total}
                  ventajas={ficha.ventajasPremium}
                  onCambiar={subirAPremium}
                />
              ) : null}
              <ResumenReserva
                className="order-1 lg:order-none"
                tour={tour}
                fechaISO={fechaISO}
                onFecha={cambiarFecha}
                horarios={horariosBarco}
                horarioIdx={horarioIdx}
                onHorario={cambiarHorario}
                horarioTxt={horarioTxt}
                horaSalida={horario?.hora ?? null}
                menu={menu}
                personas={personas}
                minPersonas={1}
                maxPersonas={maxPersonas}
                onPersonas={cambiarPersonas}
                conceptoBase={
                  // En eventos el concepto ES el paquete: «Starfish Package
                  // (hasta 12 invitados)». Asi el cliente ve en el checkout
                  // cual eligio, que es lo que pidio Derick, y de paso el
                  // desglose deja de decir «Tour fare» sobre un precio que no
                  // es por persona.
                  paqueteElegido?.precioBase
                    ? `${paqueteElegido.nombre} (${tp('up to {n} guests', { n: paqueteElegido.paxIncluidos ?? 12 })})`
                    : ficha.upgradePremium !== null
                      ? `${upgrade > 0 ? 'Light' : paquete === 'premium' ? 'Premium' : 'Light'} menu`
                      : t('Tour fare')
                }
                precioBase={esEvento ? estimacionLocal : precioLight}
                basePorPersona={!esEvento}
                upgrade={upgrade}
                lineas={checkout.pedido?.quote?.lines}
                lineasAddOns={checkout.pedido?.quote?.addons}
                descuentos={checkout.pedido?.quote?.discounts}
                importeDescuento={checkout.pedido?.quote?.discount_amount}
                importeEfectivo={checkout.pedido?.quote?.cash_discount}
                porcentajeDeposito={checkout.pedido?.quote?.deposit_pct}
                desglose={
                  tour.precioNino != null || ninos > 0 || bebes > 0
                    ? { adultos, ninos, bebes }
                    : null
                }
                onDesglose={cambiarGrupo}
                metodoPago={metodoPago}
                descuentoEfectivo={checkout.pedido?.quote?.cash_discount ?? 0}
                total={total}
                deposito={deposito}
                saldo={saldo}
                precioProvisional={checkout.pedido === null}
                variante={varianteInicial}
              />
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-linea py-6 text-center text-xs text-navy-soft">
        {t('Hispaniola Aquatic Adventures · Secure direct booking · Free cancellation up to 7 days before')}
      </footer>

      {/* Precio + acción del paso activo, siempre a la vista en móvil. */}
      <BarraMovilReserva
        deposito={deposito}
        total={total}
        texto={ctaPaso.texto}
        habilitado={ctaPaso.habilitado}
        cargando={ctaPaso.cargando}
        onAccion={ctaPaso.accion}
        alFaltar={ctaPaso.alFaltar}
      />
    </div>
  )
}

/** El estado de la conexión con Odoo, en una línea, arriba del formulario.
 *
 *  Tres casos y ninguno miente: abriendo la reserva · no se pudo abrir · el día
 *  se ha quedado sin plazas mientras se rellenaba (aviso, no bloqueo — el corte
 *  de verdad lo hace `/pay` con un 409). */
function BandaEstado({
  cargando,
  error,
  aforoOk,
}: {
  cargando: boolean
  error: ErrorApi | null
  aforoOk: boolean
}) {
  if (cargando) {
    return (
      <p role="status" className="rounded-card border border-linea bg-papel-hueso px-4 py-3 text-sm text-navy-sub">
        {t('Opening your booking…')}
      </p>
    )
  }

  if (error) {
    // `tour_not_found` es el síntoma de un catálogo sin publicar en Odoo, y
    // `network_error` el de CORS o el servidor caído. Al visitante le da igual
    // cuál: lo que necesita saber es que puede terminar por WhatsApp.
    return (
      <p role="alert" className="rounded-card border border-coral/40 bg-coral/5 px-4 py-3 text-sm leading-relaxed text-navy-sub">
        <strong className="text-navy">{t('We can’t open your booking right now.')}</strong> {t('Our booking system is not answering, so we can’t confirm prices or take the payment. You can fill this in and try again in a moment, or')}{' '}
        <a className="font-semibold text-aqua-dark underline" href="https://wa.me/18293052804" target="_blank" rel="noopener">
          {t('book it with us on WhatsApp')}
        </a>{' '}
        {t('and we’ll do it for you.')}
      </p>
    )
  }

  if (!aforoOk) {
    return (
      <p role="status" className="rounded-card border border-coral/40 bg-coral/5 px-4 py-3 text-sm leading-relaxed text-navy-sub">
        <strong className="text-navy">{t('That day just filled up for this group size.')}</strong> {t('Pick another date or fewer guests on the right — otherwise the payment will be declined at the last step.')}
      </p>
    )
  }

  return null
}

type EstadoSeccion = 'done' | 'activo' | 'pendiente'

// Una sección del acordeón (columna izquierda). Activa = formulario expandido;
// hecha = colapsada con su resumen + «Editar»; pendiente = cabecera en gris.
function SeccionPaso({
  id,
  numero,
  titulo,
  estado,
  onEditar,
  resumen,
  children,
}: {
  /** Ancla del paso — el auto-scroll al avanzar la busca por `paso-${id}`. */
  id: PasoId
  numero: number
  titulo: string
  estado: EstadoSeccion
  onEditar?: () => void
  resumen?: ReactNode
  children?: ReactNode
}) {
  return (
    <section
      id={`paso-${id}`}
      // scroll-mt-4: el auto-scroll deja el paso pegado al borde superior; sin
      // este respiro la card se lee como si estuviera cortada por arriba.
      className={`scroll-mt-4 overflow-hidden rounded-card-grande border bg-papel ${
        estado === 'activo' ? 'border-linea-fuerte' : 'border-linea'
      }`}
    >
      <header className="flex items-center justify-between gap-3 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span
            className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold ${
              estado === 'pendiente' ? 'bg-papel-hueso text-navy-soft ring-1 ring-linea' : 'bg-navy text-white'
            }`}
          >
            {estado === 'done' ? <Check className="size-4" aria-hidden="true" /> : numero}
          </span>
          <h2
            className={`font-display text-lg font-semibold ${estado === 'pendiente' ? 'text-navy-soft' : 'text-navy'}`}
          >
            {titulo}
          </h2>
        </div>
        {estado === 'done' && onEditar ? (
          <button
            type="button"
            onClick={onEditar}
            className="shrink-0 text-sm font-medium text-aqua-dark transition-colors hover:text-aqua"
          >
            {t('Edit')}
          </button>
        ) : null}
      </header>

      {estado === 'activo' ? <div className="border-t border-linea px-5 py-5 sm:px-6">{children}</div> : null}
      {estado === 'done' && resumen ? (
        <div className="border-t border-linea px-5 py-4 text-sm text-navy-sub sm:px-6">{resumen}</div>
      ) : null}
    </section>
  )
}

function Continuar({
  habilitado,
  texto = t('Continue'),
  onClick,
  alFaltar,
}: {
  habilitado: boolean
  /** Texto del botón; el paso del menú lo cambia cuando se avanza sin elegir. */
  texto?: string
  onClick: () => void
  /** [2026-12-05] Con datos a medias: llevar al campo que falta en vez de quedarse gris. */
  alFaltar?: () => void
}) {
  return (
    // [2026-08-21, auditoría móvil] `max-lg:hidden`: por debajo de lg este
    // botón NO se pinta — la acción del paso activo la lleva
    // BarraMovilReserva, fija abajo. Con los dos a la vez habría dos
    // «Continuar» idénticos en la misma pantalla, y este se va de vista en
    // cuanto la sección crece. Los dos leen el MISMO descriptor (`ctaPaso`),
    // así que no pueden decir cosas distintas.
    <div className="mt-5 max-lg:hidden">
      <FancyButton.Root variant="primary" disabled={!habilitado && !alFaltar} onClick={habilitado ? onClick : alFaltar}>
        {texto}
      </FancyButton.Root>
    </div>
  )
}
