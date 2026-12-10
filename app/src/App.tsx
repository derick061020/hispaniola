import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate, useParams } from 'react-router-dom'
import { HomePage } from '@/pages/home'
import { ScrollAlNavegar } from '@/lib/scroll-al-navegar'
import { HerramientasAgentes } from '@/lib/herramientas-agentes'
import { NavFlotante } from '@/components/home/nav-flotante'
import { AvisoMuseo } from '@/components/ui/aviso-museo'
import { Topbar } from '@/components/home/topbar'
import { FondoMarino } from '@/components/ui/fondo-marino'
import { DevMode } from '@/dev/dev-mode'

// [2026-12-01, auditoría de rendimiento pedida por Samuel] CADA PÁGINA EN SU
// PROPIO TROZO DE JS. Hasta hoy las 30 páginas iban en un único bundle de
// 2 MB (596 KB brotli) que el móvil tenía que bajar y evaluar entero antes de
// pintar la home, incluidas el funnel de reserva, /my-booking o /fundaciones.
// Lighthouse móvil: 29-30. La home se queda estática (es la página de entrada
// y su LCP no puede esperar a un segundo viaje); el resto se pide al entrar.
// El `.then` adapta los exports con nombre de pages/* al default de lazy().
const TourPage = lazy(() => import('@/pages/tour').then((m) => ({ default: m.TourPage })))
const ToursPage = lazy(() => import('@/pages/tours').then((m) => ({ default: m.ToursPage })))
const ReservarPage = lazy(() => import('@/pages/reservar').then((m) => ({ default: m.ReservarPage })))
const GraciasPage = lazy(() => import('@/pages/gracias').then((m) => ({ default: m.GraciasPage })))
const CuentaPage = lazy(() => import('@/pages/cuenta').then((m) => ({ default: m.CuentaPage })))
const PagoGrupoPage = lazy(() => import('@/pages/pago-grupo').then((m) => ({ default: m.PagoGrupoPage })))
const MiReservaPage = lazy(() => import('@/pages/mi-reserva').then((m) => ({ default: m.MiReservaPage })))
const EventoPage = lazy(() => import('@/pages/evento').then((m) => ({ default: m.EventoPage })))
const EventsPage = lazy(() => import('@/pages/events').then((m) => ({ default: m.EventsPage })))
const FiestaOnDeckPage = lazy(() => import('@/pages/fiesta-on-deck').then((m) => ({ default: m.FiestaOnDeckPage })))
const ToursYEventosPage = lazy(() => import('@/pages/tours-y-eventos').then((m) => ({ default: m.ToursYEventosPage })))
const GraciasEventoPage = lazy(() => import('@/pages/gracias-evento').then((m) => ({ default: m.GraciasEventoPage })))
const VentajaCompetitivaPage = lazy(() => import('@/pages/ventaja-competitiva').then((m) => ({ default: m.VentajaCompetitivaPage })))
const FlotaPage = lazy(() => import('@/pages/flota').then((m) => ({ default: m.FlotaPage })))
const ComidaYBarPage = lazy(() => import('@/pages/comida-y-bar').then((m) => ({ default: m.ComidaYBarPage })))
const TripulacionPage = lazy(() => import('@/pages/tripulacion').then((m) => ({ default: m.TripulacionPage })))
const TripulacionBarcoPage = lazy(() => import('@/pages/tripulacion-barco').then((m) => ({ default: m.TripulacionBarcoPage })))
const InstalacionesPage = lazy(() => import('@/pages/instalaciones').then((m) => ({ default: m.InstalacionesPage })))
const MarineParkPage = lazy(() => import('@/pages/marine-park').then((m) => ({ default: m.MarineParkPage })))
const MuseoSubacuaticoPage = lazy(() => import('@/pages/museo-subacuatico').then((m) => ({ default: m.MuseoSubacuaticoPage })))
const FundacionPage = lazy(() => import('@/pages/fundacion').then((m) => ({ default: m.FundacionPage })))
const GuiasPage = lazy(() => import('@/pages/guias').then((m) => ({ default: m.GuiasPage })))
const FaqPage = lazy(() => import('@/pages/faq').then((m) => ({ default: m.FaqPage })))
const BlogPage = lazy(() => import('@/pages/blog').then((m) => ({ default: m.BlogPage })))
const ArticuloPage = lazy(() => import('@/pages/articulo').then((m) => ({ default: m.ArticuloPage })))
const AgentesPage = lazy(() => import('@/pages/agentes').then((m) => ({ default: m.AgentesPage })))
const TrabajaConNosotrosPage = lazy(() => import('@/pages/trabaja-con-nosotros').then((m) => ({ default: m.TrabajaConNosotrosPage })))
const PorQueReservarPage = lazy(() => import('@/pages/por-que-reservar').then((m) => ({ default: m.PorQueReservarPage })))
const ContactoPage = lazy(() => import('@/pages/contacto').then((m) => ({ default: m.ContactoPage })))
const LegalPage = lazy(() => import('@/pages/legal').then((m) => ({ default: m.LegalPage })))
const FundacionesPage = lazy(() => import('@/pages/fundaciones').then((m) => ({ default: m.FundacionesPage })))

// ── UNA FICHA, UN COMPONENTE ─────────────────────────────────────────────
// [v2 2026-07-28, reportado por Samuel: «Maite en el widget está seleccionado
// por defecto, pero en la tabla hay que volver a darle click para que se ponga
// como activa»]
//
// La causa no estaba en la tabla ni en el widget, sino aquí. React Router
// REUTILIZA el mismo componente cuando solo cambia el parámetro de la ruta
// (/tours/caribbean-escape → /tours/private-charter es la misma <Route>), y los
// inicializadores de `useState` solo corren al MONTAR. Resultado: se llegaba a
// la ficha del charter con el `variante` de la ficha anterior — `null` viniendo
// del semi-privado (que no tiene botes), o `'speedboat'` viniendo de Saona, que
// no existe en el charter. El widget pintaba su bote por defecto y la tabla no
// resaltaba ninguno, hasta que un clic los volvía a poner de acuerdo.
//
// `key={slug}` fuerza a React a DESMONTAR y montar de nuevo al cambiar de
// ficha, que es la forma idiomática de decir «esto ya no es la misma página».
// Se arregla de una vez para todo el estado de la página —bote, paquete,
// personas, acordeones— y no solo para el síntoma reportado; con un
// `useEffect` de reseteo habría que acordarse de añadir cada estado futuro.
//
// Reproducido y verificado en el navegador: antes, semi-privado → charter
// dejaba la tabla sin ningún barco activo; ahora entra con Maite marcado, igual
// que entrando por URL directa.
function TourPorSlug() {
  const { slug } = useParams()
  // [v3] `/tours/:slug` no cambia de prefijo, pero SÍ cambiaron los slugs de
  // los tours — una URL vieja compartida por WhatsApp caería en una ficha
  // inexistente. Se redirige antes de montar la página.
  if (slug && slug in SLUGS_VIEJOS) {
    return <Navigate to={`/tours/${SLUGS_VIEJOS[slug]}`} replace />
  }
  return <TourPage key={slug} />
}

// [2026-08-10] Mismo tratamiento que TourPorSlug y LegalPorSlug — le FALTABA, y
// ese hueco mandaba a la HOME dos rutas del cliente. La traza: el 301 del host
// convierte `/eventos/bodas` en `/events/bodas`; aquí no se consultaba
// SLUGS_VIEJOS, así que `evento.tsx` no encontraba la clave (las reales son
// party-boat/weddings/corporate) y remataba con un <Navigate to="/">. No se
// veía en `npm run dev` porque ahí gana la ruta de la SPA: solo se reproduce
// en el deploy o con `npm run preview`.
function EventoPorSlug() {
  const { slug } = useParams()
  if (slug && slug in SLUGS_VIEJOS) {
    return <Navigate to={`/events/${SLUGS_VIEJOS[slug]}`} replace />
  }
  return <EventoPage key={slug} />
}

// Mismo caso que los tours: el prefijo `/legal/` se queda, los slugs no.
function LegalPorSlug() {
  const { slug } = useParams()
  if (slug && slug in SLUGS_VIEJOS) {
    return <Navigate to={`/legal/${SLUGS_VIEJOS[slug]}`} replace />
  }
  return <LegalPage />
}

// ── CORRECCIONES v3 (2026-08-06, plan 01 §4): RUTAS EN INGLÉS ────────────
//
// El idioma principal del sitio pasa a inglés, así que los slugs también:
// un sitio EN con rutas en español pierde la palabra clave en la URL, que es
// justo donde más barato es tenerla. Se hace AHORA porque el dominio final
// aún se estaba conectando (reunión del 07-31) — no hay indexación que
// romper, y después del lanzamiento el cambio costaría el doble.
//
// TODAS las rutas viejas siguen respondiendo con <Navigate replace>: estaban
// enlazadas desde el footer, compartidas por WhatsApp y (varias) indexadas.
// ⚠️ El <Navigate> SOLO cubre la navegación dentro de la SPA — el 301 real
// vive en netlify.toml + app/vercel.json. Sin él, entrar directo por la URL
// vieja devuelve un 200 al index y Google sigue viendo la página antigua
// como propia (misma lección que /sostenibilidad → /ventaja-competitiva).
//
// Las que NO cambian: `/tours/:slug` (ya era inglés), `/faq`, `/blog` y
// `/legal/:slug` como prefijo (sus slugs internos sí se traducen).
const REDIRECCIONES_ES_EN: [string, string][] = [
  ['/reservar/:slug', '/book/:slug'],
  ['/reservar/:slug/gracias', '/book/:slug/thank-you'],
  ['/mi-reserva', '/my-booking'],
  ['/mi-cuenta', '/account'],
  ['/eventos/:slug', '/events/:slug'],
  ['/eventos/:slug/gracias', '/events/:slug/thank-you'],
  ['/ventaja-competitiva', '/competitive-advantage'],
  ['/tripulacion', '/crew'],
  ['/instalaciones', '/facilities'],
  ['/flota', '/fleet'],
  ['/comida-y-bar', '/food-and-bar'],
  ['/fundacion', '/foundation'],
  ['/guias', '/guides'],
  ['/agentes-de-viaje', '/travel-agents'],
  ['/trabaja-con-nosotros', '/careers'],
  ['/por-que-reservar', '/why-book-direct'],
  ['/contacto', '/contact'],
]

// Redirección que CONSERVA el parámetro dinámico: `/eventos/bodas` tiene que
// llegar a `/events/weddings`, no a `/events/:slug` literal. Los slugs de
// contenido también se tradujeron (data/*.ts), así que además hay que
// mapearlos — si no, `/eventos/bodas` aterrizaría en `/events/bodas`, que ya
// no existe y daría 404.
const SLUGS_VIEJOS: Record<string, string> = {
  // [2026-09-10, Derick: «los slugs de los tours sean del nombre del tour»] La
  // URL decía el nombre INTERNO del tarifario —`semi-private-premium`, y
  // `coral` a secas— y el cliente compra «Caribbean Escape» y «Coral Quest».
  // Las tres generaciones de cada URL siguen resolviendo: el nombre en
  // español de la web vieja, el nombre interno, y el comercial de ahora.
  // Hay enlaces repartidos por WhatsApp, en correos ya enviados y en pedidos
  // guardados; ninguno puede empezar a dar 404.
  'semi-privado': 'caribbean-escape',
  'semi-private-premium': 'caribbean-escape',
  'charter-privado': 'private-charter',
  'isla-saona': 'saona-island',
  'snorkel-lovers': 'coral-quest',
  coral: 'coral-quest',
  bodas: 'weddings',
  empresas: 'corporate',
  'politica-de-cancelacion': 'cancellation-policy',
  privacidad: 'privacy',
  terminos: 'terms',
}

function RedirigeConSlug({ destino }: { destino: string }) {
  const { slug = '' } = useParams()
  const slugNuevo = SLUGS_VIEJOS[slug] ?? slug
  return <Navigate to={destino.replace(':slug', slugNuevo)} replace />
}

function App() {
  return (
    <>
      {/* React Router no resetea el scroll al navegar — sin esto, entrar a una
          ficha desde el footer de la home aterriza con el scroll al fondo. */}
      <ScrollAlNavegar />
      {/* [2026-12-02] Herramientas WebMCP para agentes de IA (no pinta nada).
          Ver lib/herramientas-agentes.tsx. */}
      <HerramientasAgentes />
      {/* [2026-11-25, Sr. Fernando] El agua con burbujas detrás de todas las
          páginas públicas (menos museo, Food & Bar, Fiesta on Deck y el
          funnel). Ver components/ui/fondo-marino.tsx y styles/marino.css. */}
      <FondoMarino />
      {/* Fuera de <Routes>: en flujo normal (no fixed, a diferencia de
          NavFlotante), así queda ANTES del hero de cada página con su propio
          fondo blanco — nunca dentro de la caja del hero. */}
      <Topbar />
      <NavFlotante />
      {/* [2026-10-02] El puente al party boat, 2ª versión: al rincón y con
          foto. La 1ª iba centrada abajo y tapaba las tarjetas de tours. Fuera
          de <Routes> porque es de todo el sitio; el propio componente decide
          dónde callarse.
          [2026-10-22, Marketing en «MARKETING WEB», captura del aviso + «@Derick
          Desactivar»] Fuera el party boat.
          [2026-10-22, Samuel: «reutiliza este popup para que ahora mande a la
          landing de agentes»] El mismo aviso, ahora a hispaniolatravelagents.com.
          [2026-10-23, Derick: «elimina esto definitivamente»] Borrado del todo,
          componente incluido (ui/aviso-party-boat.tsx, recuperable del
          historial de git). A los agentes se llega por el enlace «Travel
          agents only» de la banda de premios. */}
      {/* [2026-10-08] El ojo de buey del museo. Va en otra esquina que el
          aviso del party boat —arriba a la derecha, no abajo— para que los
          dos puedan convivir sin taparse. */}
      <AvisoMuseo />
      {/* [2026-12-01] Mientras llega el trozo de la página: un hueco del alto
          de la ventana, para que el footer no suba y luego salte (CLS). */}
      <Suspense fallback={<div className="min-h-svh" aria-busy="true" />}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        {/* [2026-09-08] El catalogo en su propia pagina. Va ANTES de
            `/tours/:slug` por legibilidad; React Router puntua las rutas y
            la estatica gana igualmente, pero leidas en orden se entiende
            que `/tours` es la lista y `/tours/algo` la ficha. */}
        <Route path="/tours" element={<ToursPage />} />
        <Route path="/tours/:slug" element={<TourPorSlug />} />
        <Route path="/book/:slug" element={<ReservarPage />} />
        <Route path="/book/:slug/thank-you" element={<GraciasPage />} />
        <Route path="/my-booking" element={<MiReservaPage />} />
        {/* [2026-12-10, Sr. Fernando] Pago por grupos: el enlace que comparte el organizador. */}
        <Route path="/group-pay/:token" element={<PagoGrupoPage />} />
        {/* [2026-08-18] El área privada. `/mi-cuenta` queda como alias en
            español, igual que /mi-reserva → /my-booking. */}
        <Route path="/account" element={<CuentaPage />} />
        {/* [2026-09-08] Las tres ocasiones juntas, igual que /tours. */}
        <Route path="/events" element={<EventsPage />} />
        {/* [2026-11-24, Sr. Fernando en Gerencia] Fiesta on Deck: las dos
            experiencias de la marca nueva, dentro de /events. Rutas ESTÁTICAS
            (React Router las puntúa por encima de /events/:slug, así que ganan
            aunque vayan en cualquier orden); su plantilla no es la de evento
            —ver pages/fiesta-on-deck.tsx—. `key` para que al cambiar de una a
            otra se reinicie el estado (paquete, invitados, banderas). */}
        <Route path="/events/fiesta-on-deck-afro" element={<FiestaOnDeckPage key="afro" slug="fiesta-on-deck-afro" />} />
        <Route path="/events/fiesta-on-deck-latin" element={<FiestaOnDeckPage key="latin" slug="fiesta-on-deck-latin" />} />
        <Route path="/events/:slug" element={<EventoPorSlug />} />
        <Route path="/events/:slug/thank-you" element={<GraciasEventoPage />} />
        {/* [2026-10-02, pedido de marketing] Tours y eventos en UNA página,
            los dos a la vista a la vez. En la raíz y no bajo /tours ni
            /events: no es hija de ninguna. El porqué de la URL, en la
            cabecera de pages/tours-y-eventos.tsx. */}
        <Route path="/tours-and-events" element={<ToursYEventosPage />} />
        {/* [v2 2026-07-28] `/sostenibilidad` → `/competitive-advantage`: el
            cliente encuadra esta página como su VENTAJA COMPETITIVA (slides
            57-64) y el slug sigue al encuadre. La vieja es URL indexada y
            enlazada desde fuera, así que redirige, NO devuelve 404 — y en
            producción con un 301 REAL (netlify.toml), que este <Navigate> no
            puede dar: aquí solo cubre la navegación dentro de la SPA. */}
        <Route path="/competitive-advantage" element={<VentajaCompetitivaPage />} />
        <Route path="/sostenibilidad" element={<Navigate to="/competitive-advantage" replace />} />
        {/* [v2 2026-07-27] Las 3 páginas en que se parte «Nosotros», según el
            menú nuevo que el cliente dictó en la reunión del 07-24. */}
        <Route path="/crew" element={<TripulacionPage />} />
        {/* ⚠️ TEMPORAL — variante de /tripulacion para comparar dos ideas de
            diseño (el muro de caras contra el plano del barco), pedida por
            Samuel el 2026-07-28. No está en el menú ni en el sitemap: se llega
            desde el Dev Mode. SE BORRA en cuanto se decida cuál gana; ver la
            cabecera de pages/tripulacion-barco.tsx. */}
        <Route path="/crew-boat" element={<TripulacionBarcoPage />} />
        <Route path="/facilities" element={<InstalacionesPage />} />
        {/* [v3 2026-08-06, plan 05 §6] Pagina NUEVA: el parque marino.
            Solo en ingles — nace despues de la decision de slugs EN, asi que
            no tiene ruta vieja en español de la que redirigir. */}
        <Route path="/marine-park" element={<MarineParkPage />} />
        {/* [2026-10-07, Raymond en la reunión del 05-10] El museo subacuático,
            versión comercial. Raymond dijo «/museo»; Samuel: la URL sigue la
            nomenclatura en inglés del sitio. Se entra desde el desplegable
            de Sostenibilidad (NAV_SOSTENIBILIDAD). */}
        <Route path="/underwater-museum" element={<MuseoSubacuaticoPage />} />
        <Route path="/fleet" element={<FlotaPage />} />
        {/* [2026-10-17] Food & Bar — pendiente de aprobación de Marketing en QA.
            [2026-10-22, Samuel] Aquí vive la propuesta 3 de Food & Bar, aprobada
            como versión definitiva. */}
        <Route path="/food-and-bar" element={<ComidaYBarPage />} />
        {/* ⚠️ SINGULAR. Es la fundación del cliente. NO confundir con
            `/fundaciones` (plural, abajo), que es la página interna de tokens. */}
        <Route path="/foundation" element={<FundacionPage />} />
        {/* `/nosotros` DESAPARECE como página (reunión 07-24, 29:02: «no va a
            haber una página única de nosotros, sino estas tres cosas»). Pero es
            una URL indexada y enlazada desde fuera: redirige, NO devuelve 404.
            `replace` para no dejar basura en el historial del navegador. */}
        <Route path="/nosotros" element={<Navigate to="/crew" replace />} />
        <Route path="/guides" element={<GuiasPage />} />
        <Route path="/faq" element={<FaqPage />} />
        {/* Blog (correcciones v1 del cliente, planes/06-blog.md). El artículo
            va DESPUÉS del índice: React Router v6 no lo necesita (no hay
            ambigüedad entre /blog y /blog/:slug) pero se lee mejor. */}
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<ArticuloPage />} />
        <Route path="/travel-agents" element={<AgentesPage />} />
        {/* Correcciones v1 del cliente (2026-07-22): página nueva. Los tres
            enlaces del footer ("Como proveedor…", "…creador…", "…afiliado")
            traen aquí con `?perfil=`, no a tres rutas gemelas. */}
        <Route path="/careers" element={<TrabajaConNosotrosPage />} />
        {/* [v2 2026-07-28, plan 07 — slides 50-56] La página que el cliente
            pide detrás de su insignia amarilla «¿POR QUÉ RESERVAR CON
            NOSOTROS?». Reemplaza a `/reserva-directa` (retirada entera). */}
        <Route path="/why-book-direct" element={<PorQueReservarPage />} />
        {/* La URL vieja NO devuelve 404: estaba enlazada desde el footer y
            desde «Ver comparación →» de la ficha, y se ha compartido por
            WhatsApp. `replace` para no dejar basura en el historial. */}
        <Route path="/reserva-directa" element={<Navigate to="/why-book-direct" replace />} />
        <Route path="/contact" element={<ContactoPage />} />
        <Route path="/legal/:slug" element={<LegalPorSlug />} />
        {/* `/fundaciones` (PLURAL) es la página INTERNA de tokens del
            proyecto, la que documenta la paleta para el traspaso a Figma.
            Hasta la v3 se diferenciaba en UNA letra de `/fundacion` (la
            fundación del cliente) y hacía falta este aviso a gritos; ahora la
            pública es `/foundation` y la colisión desaparece. Se mantiene el
            slug español a propósito: es herramienta interna, no va a Figma ni
            al sitemap, y renombrarla rompería enlaces del Dev Mode. */}
        <Route path="/fundaciones" element={<FundacionesPage />} />

        {/* ── Rutas viejas en español → 301 (ver el bloque de arriba) ────── */}
        {REDIRECCIONES_ES_EN.map(([viejo, nuevo]) =>
          viejo.includes(':slug') ? (
            <Route key={viejo} path={viejo} element={<RedirigeConSlug destino={nuevo} />} />
          ) : (
            <Route key={viejo} path={viejo} element={<Navigate to={nuevo} replace />} />
          ),
        )}

        {/* [2026-09-14, Samuel: «todos los 404 de hispaniola que redirijan a la
            home»] La ruta comodin deja de pintar la pagina 404 (pages/
            no-encontrado.tsx, que se conserva por si se vuelve atras) y manda
            a la home, igual que ya hacian tour, evento y legal con un slug
            desconocido. En el hosting el .htaccess ya sirve index.html para
            cualquier ruta, asi que este <Navigate> es el unico sitio donde se
            decide que ve el visitante perdido. */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
      {import.meta.env.DEV ? <DevMode /> : null}
    </>
  )
}

export default App
