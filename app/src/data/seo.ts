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
  '/': {
    titulo: 'Catamaran Tours in Punta Cana | Hispaniola Aquatic',
    descripcion:
      'Snorkeling in a real coral nursery, a secluded beach and food cooked on board. Small groups, 4.9 stars from 5,720 reviews. Book direct.',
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
}
