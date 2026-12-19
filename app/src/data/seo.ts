// Títulos y descripciones para buscadores, por ruta.
//
// [2026-10-23, Marketing, «CAMBIOS-SEO-GEO-PARA-DESARROLLO-ODOO-hispaniola»,
// punto 3] Cada página se titulaba con el nombre comercial más la marca («Our
// tours · Hispaniola Aquatic Adventures»), y nadie busca «Our tours»: la
// búsqueda «catamaran excursion bavaro» estaba en posición 3 con cero clics.
// Estos textos los escribió y midió Marketing (≤ 60 caracteres el título,
// ≤ 160 la descripción): se pegan TAL CUAL, sin añadir la marca detrás, que ya
// la llevan donde cabe.
//
// Van en inglés y solo con la web en inglés, que es la que lee Google; en
// español cada página sigue con su título traducido. Los H1 no se tocan (voz de
// marca, regla 1 del documento) y las rutas tampoco (regla 3).
//
// ⚠️ La portada dice «4.9 stars from 5,720 reviews»: Marketing pide confirmarlo
// con Operaciones, porque cambia con el tiempo. Ya no dice «#1 on TripAdvisor
// 7 years running», que habría que poder demostrar.

// [2026-12-02] `descripcion` opcional: sin ella, la página usa la suya (ver
// el bloque de la Auditoría SEO de Miguel, al final).
export type SeoRuta = { titulo: string; descripcion?: string }

export const SEO_POR_RUTA: Record<string, SeoRuta> = {
  // objetivo: catamaran punta cana · 2.514 impresiones
  // [2026-12-18, Gerencia «Semana 2 SEO»] La descripción dice DE DÓNDE salen
  // los tours (Playa Bibijagua) y que barcos y tripulación son propios.
  '/': {
    titulo: 'Catamaran Tours in Punta Cana | Hispaniola Aquatic',
    descripcion:
      'Catamaran and snorkeling tours in Punta Cana from Playa Bibijagua. Own boats and crew, food cooked on board. 4.9 stars from 5,720 reviews. Book direct.',
  },
  // objetivo: punta cana catamaran tours 303 + punta cana boat tours 558
  '/tours': {
    titulo: 'Punta Cana Catamaran Tours and Boat Excursions',
    descripcion:
      'Catamaran tours and boat excursions in Punta Cana: shared snorkeling trips, Saona Island and private charters. Small groups, book direct.',
  },
  // objetivo: snorkeling punta cana · 1.568 impresiones
  '/tours/coral-quest': {
    titulo: 'Coral Reef Snorkeling Tour in Punta Cana | All Ages',
    descripcion:
      // [2026-12-03, Melvin] Sin «protected reefs».
      'Snorkeling tour in Punta Cana for all ages: coral nursery, symbolic coral planting, underwater museum and the reefs of our exclusive Marine Park. Marine biologist on board.',
  },
  // objetivo: punta cana snorkeling excursions · 257 impresiones
  '/tours/caribbean-escape': {
    // [2026-10-30] PDF HAA-LEG-002 §8: edad mínima 15, no «solo adultos». ⚠️ Título SEO: avisar a Marketing.
    titulo: 'Catamaran Snorkeling Tour in Punta Cana for Ages 15+',
    descripcion:
      // [2026-12-03, Melvin] Sin «protected reef snorkeling».
      'Catamaran in Punta Cana for ages 15+: reef snorkeling in our exclusive Marine Park, underwater museum, secluded beach and chef-cooked lunch on board.',
  },
  // objetivo: isla saona tours 828 + saona island excursion 357
  '/tours/saona-island': {
    titulo: 'Saona Island Excursion from Punta Cana by Catamaran',
    descripcion:
      'Saona Island excursion from Punta Cana: full day by catamaran or speedboat, natural pool, Catuano beach and lunch. Choose your boat.',
  },
  // objetivo: private catamaran punta cana · 433 impresiones
  '/tours/private-charter': {
    titulo: 'Private Catamaran in Punta Cana | Charter for Groups',
    descripcion:
      'Private catamaran charter in Punta Cana: the whole boat for your group, any size. Snorkeling, natural pool, bar and food on board.',
  },
  // objetivo: party boat punta cana excursion · 203 impresiones
  '/events/party-boat': {
    titulo: 'Party Boat in Punta Cana | Private Catamaran Parties',
    descripcion:
      'Party boat in Punta Cana on a private catamaran: music, bar and the whole boat for your group. Birthdays, bachelor and bachelorette parties.',
  },

  // ── [2026-12-02, Auditoría SEO de Miguel (29/11): «Solo 7 rutas tienen
  // título SEO propio. El resto usa títulos genéricos como "Our fleet" o
  // "Guides" más la marca — darles título y descripción con palabra clave y
  // "Punta Cana"»] ─────────────────────────────────────────────────────────
  // Escritos con lo que la propia página ya dice (su descripción y su H1):
  // nada de datos nuevos. ≤ 60 caracteres. Sin `descripcion` = se queda la de
  // la página, que ya nombra Punta Cana; con ella = la de la página con
  // «Punta Cana» donde no lo decía. ⚠️ Pendientes de que Marketing los revise.
  '/events': {
    titulo: 'Private Events & Party Boats in Punta Cana | Hispaniola',
    descripcion:
      'Party boats, weddings and corporate charters in Punta Cana: the whole catamaran for your group, on the Caribbean. Ask for a quote.',
  },
  '/tours-and-events': { titulo: 'Tours and Events in Punta Cana | Hispaniola Aquatic' },
  '/events/weddings': {
    titulo: 'Catamaran Weddings in Punta Cana | Hispaniola Aquatic',
    descripcion:
      'Private catamaran weddings and pre and post wedding celebrations in Punta Cana – Bávaro: the whole boat for your guests, on the Caribbean.',
  },
  '/events/corporate': {
    titulo: 'Corporate Events and MICE on a Catamaran in Punta Cana',
    descripcion:
      'Meetings, incentives, conferences and exhibitions on a private catamaran in Punta Cana – Bávaro. Corporate events for your team, ask for a quote.',
  },
  '/competitive-advantage': {
    titulo: 'Sustainable Catamaran Tours in Punta Cana | Hispaniola',
    descripcion:
      'Coral reef restoration in Punta Cana, support for local communities and responsible operations: the Bávaro Reefs Foundation behind every tour.',
  },
  '/foundation': {
    titulo: 'Bávaro Reefs Foundation: Coral Restoration in Punta Cana',
    descripcion:
      'Bávaro Reefs Foundation: coral restoration and artificial reefs in Punta Cana since 2016, in partnership with the Ministry of the Environment.',
  },
  '/crew': {
    titulo: 'Our Crew: Captains and Guides in Punta Cana | Hispaniola',
    descripcion:
      'The people behind every Hispaniola tour in Punta Cana: captains, guides, kitchen, marine biology, office and the foundation.',
  },
  '/facilities': { titulo: 'Our Facilities in Punta Cana: Marine Museum and Lab' },
  '/fleet': {
    titulo: 'Catamaran and Speedboat Fleet in Punta Cana | Hispaniola',
    descripcion:
      'Our fleet in Punta Cana: sailing and power catamarans, speedboats and the event catamaran, each with video, gallery and a full spec sheet.',
  },
  '/food-and-bar': { titulo: 'Food and Open Bar on Our Punta Cana Tours | Hispaniola' },
  '/faq': {
    titulo: 'Punta Cana Catamaran Tours FAQ | Hispaniola Aquatic',
    descripcion:
      'Bookings and payments, what to bring, food, weather and children: the 17 most asked questions about our catamaran tours in Punta Cana.',
  },
  '/guides': { titulo: 'Snorkeling and Sailing Guides for Punta Cana | Hispaniola' },
  '/blog': { titulo: 'Punta Cana Travel Blog: Tips, Guides and Stories' },
  '/contact': { titulo: 'Contact Hispaniola Aquatic Adventures | Punta Cana' },
  '/travel-agents': {
    titulo: 'Travel Agents and DMCs: Catamaran Tours in Punta Cana',
    descripcion:
      'Registration for travel agencies and DMCs booking catamaran tours in Punta Cana: direct coordination, formal invoicing and real availability.',
  },
  '/careers': { titulo: 'Work With Us in Punta Cana | Hispaniola Aquatic Adventures' },
  '/marine-park': { titulo: 'Marine Park in Punta Cana: Turtles, Reefs and Museum' },
  '/underwater-museum': { titulo: 'Underwater Museum in Punta Cana (Bávaro) | Hispaniola' },
  '/why-book-direct': { titulo: 'Why Book Your Punta Cana Catamaran Tour Direct' },

  // [2026-12-18, Gerencia (Sr. Fernando), informe de Bing Webmaster Tools]
  // Las dos Fiesta on Deck usaban «nombre · marca» y una descripción de más de
  // 200 caracteres que Bing corta. Título con «party boat» y «Punta Cana».
  '/events/fiesta-on-deck-afro': {
    titulo: 'Fiesta on Deck Afro Caribbean: Party Boat in Punta Cana',
    descripcion:
      'Private party boat in Punta Cana with Afrobeats, Hip-Hop, R&B and Dancehall, Afro Caribbean food on deck and hotel pick-up included.',
  },
  '/events/fiesta-on-deck-latin': {
    titulo: 'Fiesta on Deck Latin Party: Party Boat in Punta Cana',
    descripcion:
      'Private party boat in Punta Cana with reggaetón, dembow, bachata and merengue, Latin food on deck and hotel pick-up included.',
  },
}

// ── [2026-12-18, Gerencia (Sr. Fernando), informe de Bing Webmaster Tools:
// «escribir título y descripción propios en cada página principal; en las
// páginas en español, el texto en español»] ─────────────────────────────────
// Hasta hoy las páginas /es/ se titulaban «Nombre · Hispaniola Aquatic
// Adventures» («Coral Quest · …», «Nuestros tours · …»): sin palabra clave, y
// en /es/food-and-bar la descripción salía en inglés. Mismo criterio que los
// ingleses de arriba: ≤ 60 caracteres el título, ≤ 160 la descripción, con
// «Punta Cana» y lo que la propia página ya dice (nada de datos nuevos). La
// cifra de reseñas es la de RESENAS_AGREGADO (data/home.ts): 4,9 / 5.720.
// Sin `descripcion` = se queda la de la página, que ya está en español.
export const SEO_POR_RUTA_ES: Record<string, SeoRuta> = {
  '/': {
    titulo: 'Tours en catamarán en Punta Cana | Hispaniola Aquatic',
    descripcion:
      'Tours en catamarán y snorkel en Punta Cana desde Playa Bibijagua. Barcos y tripulación propios, comida hecha a bordo. 4,9★ con 5.720 reseñas. Reserva directo.',
  },
  '/tours': {
    titulo: 'Tours en catamarán y excursiones en barco en Punta Cana',
    descripcion:
      'Tours en catamarán y excursiones en barco en Punta Cana: snorkel en grupo pequeño, Isla Saona y chárters privados. Reserva directo.',
  },
  '/tours/coral-quest': {
    titulo: 'Tour de snorkel en Punta Cana para todas las edades',
    descripcion:
      'Snorkel en Punta Cana para todas las edades: vivero y siembra simbólica de coral, museo submarino y los arrecifes de nuestro Parque Marino exclusivo.',
  },
  '/tours/caribbean-escape': {
    titulo: 'Catamarán con snorkel en Punta Cana, desde 15 años',
    descripcion:
      'Catamarán en Punta Cana para mayores de 15 años: snorkel en el arrecife de nuestro Parque Marino, museo submarino, playa apartada y almuerzo a bordo.',
  },
  '/tours/saona-island': {
    titulo: 'Excursión a Isla Saona desde Punta Cana en catamarán',
    descripcion:
      'Excursión a Isla Saona desde Punta Cana: día completo en catamarán o speedboat, piscina natural, playa y almuerzo. Elige tu barco.',
  },
  '/tours/private-charter': {
    titulo: 'Catamarán privado en Punta Cana | Chárter para grupos',
    descripcion:
      'Chárter de catamarán privado en Punta Cana: el barco entero para tu grupo, de cualquier tamaño. Snorkel, piscina natural, bar y comida a bordo.',
  },
  '/tours-and-events': { titulo: 'Tours y eventos en Punta Cana | Hispaniola Aquatic' },
  '/events': {
    titulo: 'Eventos privados y party boats en Punta Cana | Hispaniola',
    descripcion:
      'Party boats, bodas y eventos de empresa en Punta Cana: el catamarán entero para tu grupo, en el Caribe. Pide tu cotización.',
  },
  '/events/party-boat': {
    titulo: 'Party boat en Punta Cana | Fiestas en catamarán privado',
    descripcion:
      'Party boat en Punta Cana en catamarán privado: música, bar y el barco entero para tu grupo. Cumpleaños, despedidas de soltero y de soltera.',
  },
  '/events/weddings': {
    titulo: 'Bodas en catamarán en Punta Cana | Hispaniola Aquatic',
    descripcion:
      'Bodas en catamarán privado y celebraciones antes y después de la boda en Punta Cana – Bávaro: el barco entero para tus invitados, en el Caribe.',
  },
  '/events/corporate': {
    titulo: 'Eventos de empresa y MICE en catamarán en Punta Cana',
    descripcion:
      'Reuniones, incentivos, congresos y presentaciones en un catamarán privado en Punta Cana – Bávaro. Eventos de empresa para tu equipo: pide cotización.',
  },
  '/events/fiesta-on-deck-afro': {
    titulo: 'Fiesta on Deck Afro Caribbean: party boat en Punta Cana',
    descripcion:
      'Party boat privado en Punta Cana con afrobeats, hip-hop, R&B y dancehall, comida afrocaribeña a bordo y recogida en el hotel incluida.',
  },
  '/events/fiesta-on-deck-latin': {
    titulo: 'Fiesta on Deck Latin Party: party boat en Punta Cana',
    descripcion:
      'Party boat privado en Punta Cana con reguetón, dembow, bachata y merengue, comida latina a bordo y recogida en el hotel incluida.',
  },
  '/competitive-advantage': { titulo: 'Tours en catamarán sostenibles en Punta Cana | Hispaniola' },
  '/foundation': {
    titulo: 'Bávaro Reefs Foundation: restauración de coral en Punta Cana',
    descripcion:
      'Bávaro Reefs Foundation: restauración de coral y arrecifes artificiales en Punta Cana desde 2016, junto al Ministerio de Medio Ambiente.',
  },
  '/crew': {
    titulo: 'Nuestra tripulación: capitanes y guías en Punta Cana',
    descripcion:
      'Las personas detrás de cada tour de Hispaniola en Punta Cana: capitanes, guías, cocina, biología marina, oficina y fundación.',
  },
  '/facilities': { titulo: 'Instalaciones en Punta Cana: museo marino y laboratorio' },
  '/fleet': {
    titulo: 'Flota de catamaranes y speedboats en Punta Cana | Hispaniola',
    descripcion:
      'Nuestra flota en Punta Cana: catamaranes a vela y a motor, speedboats y el catamarán de eventos, cada uno con vídeo, galería y ficha técnica.',
  },
  '/food-and-bar': {
    titulo: 'Comida y barra libre en nuestros tours en Punta Cana',
    descripcion:
      'Los menús de nuestra Cocina Flotante y la barra libre, tour por tour: platos gourmet, el Menú Premium y bebidas durante todo el tour en Punta Cana.',
  },
  '/faq': {
    titulo: 'Preguntas frecuentes: tours en catamarán en Punta Cana',
    descripcion:
      'Reservas y pagos, qué llevar, comida, clima y niños: las 17 preguntas más frecuentes sobre nuestros tours en catamarán en Punta Cana.',
  },
  '/guides': {
    titulo: 'Guías de snorkel y navegación en Punta Cana | Hispaniola',
    descripcion:
      'Consejos reales de snorkel y navegación en Punta Cana: cómo es el arrecife, cuánto se navega a vela, si el mar es seguro y qué marisco servimos.',
  },
  '/blog': { titulo: 'Blog de viajes de Punta Cana: consejos, guías e historias' },
  '/contact': { titulo: 'Contacto: Hispaniola Aquatic Adventures en Punta Cana' },
  '/travel-agents': {
    titulo: 'Agentes de viaje y DMC: tours en catamarán en Punta Cana',
    descripcion:
      'Registro para agencias de viaje y DMC que reservan tours en catamarán en Punta Cana: coordinación directa, facturación formal y disponibilidad real.',
  },
  '/careers': { titulo: 'Trabaja con nosotros en Punta Cana | Hispaniola Aquatic' },
  '/marine-park': { titulo: 'Parque Marino en Punta Cana: tortugas, arrecifes y museo' },
  '/underwater-museum': {
    titulo: 'Museo submarino en Punta Cana (Bávaro) | Hispaniola',
    descripcion:
      'Esculturas que funcionan como arrecife, dentro de nuestro Parque Marino exclusivo en Bávaro. El Museo Submarino ya está abierto, en la ruta del Coral Quest.',
  },
  '/why-book-direct': { titulo: 'Por qué reservar directo tu tour en catamarán en Punta Cana' },
}
