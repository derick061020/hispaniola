# MAPA de Hispaniola Aquatic Adventures

- Local (build tal como se publica, con prerender, 301 y 404 reales): http://127.0.0.1:4816  ·  Producción: https://hispaniolaaquaticadventures.com
- Cómo arrancarla: `cd app && npm run build && node scripts/servidor-local.mjs 4816` (desarrollo: `npm run dev`, pero ahí no se ven ni redirecciones ni 404)
- Última puesta al día: 2026-12-02 (creado en el encargo de la Auditoría SEO de Miguel: prerender de todas las rutas, 404 reales, redirecciones 301)

## Rutas

| Ruta | Qué es | Debe verse |
|---|---|---|
| / | Home | Redefining the Caribbean Catamaran |
| /tours | Catálogo de tours | Choose your Caribbean |
| /tours/coral-quest | Ficha de tour (todas las edades) | Coral Quest |
| /tours/caribbean-escape | Ficha de tour (15+) | Caribbean Escape |
| /tours/saona-island | Ficha de tour Isla Saona | Saona Island |
| /tours/private-charter | Ficha del charter privado | Private Charter |
| /events | Eventos | Celebrate on board |
| /events/party-boat | Evento: party boat | Best Moments at Sea |
| /events/weddings | Evento: bodas | Wedding Celebrations at Sea |
| /events/corporate | Evento: corporativo / MICE | Corporate Events |
| /events/fiesta-on-deck-afro | Fiesta On Deck Afro | Fiesta On Deck |
| /events/fiesta-on-deck-latin | Fiesta On Deck Latin | Fiesta On Deck |
| /tours-and-events | Tours y eventos | Tours and events in Punta Cana |
| /competitive-advantage | Sostenibilidad / ventaja | Your booking supports |
| /crew | Tripulación | The people behind the scenes |
| /facilities | Instalaciones | More Than a Marina |
| /marine-park | Parque marino | Where Every Adventure Gives Back |
| /underwater-museum | Museo subacuático | A reef that began as a sculpture |
| /fleet | Flota | The fleet that brings every adventure |
| /food-and-bar | Comida y bar | Food & Bar |
| /foundation | Fundación Arrecifes de Bávaro | Caring for the reefs |
| /guides | Guías | Punta Cana guides |
| /faq | Preguntas frecuentes | Frequently asked questions |
| /blog | Blog (lista; artículos de Odoo + fijos) | The Caribbean, told by the people |
| /travel-agents | Registro de agencias | Register your agency or DMC |
| /careers | Trabaja con nosotros | room on board |
| /why-book-direct | Por qué reservar directo | Book direct. Get more. |
| /contact | Contacto | Speak with local experts |

Fuera del recorrido automático (pintan solo en el navegador o dependen del visitante): `/book/:slug` (funnel de reserva, noindex), `/my-booking`, `/account`, `/events/:slug/thank-you`, `/legal/:slug` (noindex), `/crew-boat` (variante interna: 404 al rastreador y noindex).

## Interacciones

### Menú móvil
- ruta: /
- pasos:
  - ancho: 390
  - clic: button:has(svg.lucide-menu) >> visible=true
  - espera: Tours
- cómo probar a mano: a 390, abrir el menú (icono de tres rayas), ir a cada enlace y volver; se cierra al elegir.

### Megamenú de escritorio
- ruta: /
- pasos:
  - ancho: 1440
  - clic: button:has-text("About us")
  - espera: Crew
- cómo probar a mano: a 1440, abrir «About us» y los demás desplegables; Escape los cierra.

### Página que no existe (404 real)
- ruta: /no-existe-qa
- automatica: no
- cómo probar a mano: `curl -I http://127.0.0.1:4816/no-existe-qa` → 404 (el cuerpo es la SPA, que manda a la home a la persona).

### Redirecciones de URL antiguas
- ruta: /semi-private-snorkeling-catamaran-excursion-puntacana.php
- automatica: no
- cómo probar a mano: `curl -I` → 301 a /tours/caribbean-escape; `/educational-snorkeling-for-snorkel-lovers.php` → 301 a /tours/coral-quest (corregidas el 02/12, Auditoría SEO).

### Reserva de un tour (funnel)
- ruta: /tours/coral-quest
- automatica: no
- datos de prueba: Prueba QA · correo de pruebas · sin pagar
- cómo probar a mano: «See availability» → elegir fecha y personas → el total lo da Odoo (`/quote`). No pulsar «Pay» sin el OK de Samuel: crea la reserva en Odoo.

## Notas
- En local, las llamadas a la API de Odoo (`sistemashispaniola.com/api/web/v1/*`) fallan por CORS: el origen `127.0.0.1` no está en `cors_origins`. No es un fallo de la web; la página usa sus datos de respaldo.
- Los precios y la disponibilidad salen de Odoo; el catálogo tiene que estar sembrado en el Odoo de producción.
- Apache (`dist/.htaccess`, generado por `scripts/genera-htaccess.mjs`) y Vercel (`app/vercel.json`) llevan las mismas reglas; `scripts/servidor-local.mjs` las imita para probar.
