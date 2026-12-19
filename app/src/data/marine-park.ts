import { traducible } from '@/lib/i18n'

// MARINE PARK — la página NUEVA de las correcciones v3 (plan 05 §6,
// WEBSITE - NOSOTROS págs. 16–17).
//
// El cliente entrega una página entera escrita: héroe, cuatro bloques
// numerados y la pulsera de la fundación. No existía en el sitio — su
// contenido vivía repartido entre /instalaciones (la zona «Museo exterior
// marino», que en esta misma tanda SALE de ahí) y el discurso de coral de
// /fundacion y /ventaja-competitiva.
//
// ⚠️ POR QUÉ NO ES UNA DUPLICACIÓN. Las tres páginas hablan de coral y
// tortugas, y la división que el propio copy aprobado respeta es:
//   · Marine Park          → EL LUGAR. Lo que visitas y ves bajo el agua.
//   · /fundacion           → LA ORGANIZACIÓN. Quién lo hace y con qué dinero.
//   · /ventaja-competitiva → EL ARGUMENTO. Por qué eso te conviene a ti.
// Se enlazan entre ellas en vez de repetirse. Esta página además ALIVIA el
// solapamiento que la v2 dejó abierto: en cuanto exista, /ventaja-competitiva
// puede dejar de contar el detalle del museo.
//
// ⚠️ FOTOS: todas son REALES y ya estaban en el repo — las del vivero de coral
// y del museo que usaba la zona de /instalaciones, más las submarinas de la
// galería de Snorkel Lovers. No hay ninguna inventada ni de stock. Lo que
// falta son fotos específicas de las esculturas (el pelotero, el Diablo
// Cojuelo, la mesa de dominó): esas están pedidas, y hasta que lleguen el
// bloque del museo se ilustra con el arrecife y el vivero, que es lo que
// rodea al museo.

export type BloqueMarinePark = {
  /** Numeral editorial («01», «02»…). El héroe y la pulsera no lo llevan. */
  numero?: string
  titulo: string
  /** El claim corto que el cliente pone bajo cada número. */
  claim: string
  parrafos: string[]
  /** Los ✔ del documento. Ausente donde el cliente no los puso. */
  checks?: string[]
  /** [2026-09-01, UPDATES 09/01 pág. 2: «PONER PARENTISIS (LAUNCHING NOVEMBER
   *  1ST, 2026)» sobre el museo, y «TAMBIEN PARA» la pulsera] Aviso de que lo
   *  que describe el bloque TODAVÍA NO ESTÁ ABIERTO.
   *
   *  Es un campo y no texto pegado al título porque cambia de naturaleza: los
   *  dos bloques hablan en presente («Discover one of Punta Cana's most unique
   *  underwater attractions») de algo que aún no se puede visitar, y esa
   *  contradicción hay que resolverla EN PANTALLA, no confiando en que el
   *  visitante ate cabos. Cuando el museo abra, se borran las dos líneas y los
   *  bloques quedan como estaban.
   *
   *  El texto va tal cual lo escribe el cliente, con sus paréntesis, que es
   *  literalmente lo que pidió. */
  lanzamiento?: string
  /** [2026-10-07] Enlace a la página propia del tema, cuando la tiene. Hoy
   *  solo el museo (/underwater-museum, la versión comercial que pidió
   *  Raymond): aquí se queda el resumen y allí se vende. */
  enlace?: { texto: string; to: string }
  foto: string
  fotoAlt: string
}

export const MARINE_PARK = traducible({
  eyebrow: 'Marine Park',
  titulo: 'Where Every Adventure Gives Back',
  // El cliente remata el titular con ⭐⭐⭐. Es una marca de ÉNFASIS suya en el
  // documento (usa la misma en /instalaciones), no parte del copy: se respeta
  // el texto y el énfasis lo pone la tipografía, no tres emojis en un H1.
  lead: "The Caribbean isn't just where we work. It's our home. Every coral we restore, every turtle we protect, and every reef we help recover is part of our commitment to preserving Punta Cana for future generations. When you visit our Marine Park, you become part of that mission.",
  heroFoto: 'arrecife-fondo-cenital-v2',
  heroFotoAlt: 'The reef seen from the air, turquoise water over the coral structures',

  bloques: [
    {
      numero: '01',
      titulo: 'Underwater Museum',
      claim: 'More Than Art. A Living Reef.',
      parrafos: [
        "Discover one of Punta Cana's most unique underwater attractions. Dominican-inspired sculptures (including a baseball player, pitcher, Carnival Devil, musicians, and a traditional domino table) blend culture with marine conservation beneath the sea.",
        'Surrounding the museum are more than 70 artificial reef structures designed to restore coral ecosystems, provide shelter for marine life, and create new habitats where fish can thrive.',
      ],
      checks: [
        'Dominican cultural sculptures',
        'More than 70 reef restoration structures',
        'Coral gardening & marine habitat creation',
      ],
      // [2026-12-03, Melvin] El museo abrió el 15/11: ya no se anuncia la fecha.
      lanzamiento: 'Now open',
      enlace: { texto: 'Explore the Underwater Museum', to: '/underwater-museum' },
      foto: 'marine-park-museo',
      fotoAlt: 'A diver next to one of the sculptures of the underwater museum',
    },
    {
      titulo: 'Foundation Bracelet',
      claim: 'Your Ticket Protects the Ocean',
      parrafos: [
        'Access to the Underwater Museum is included through a Foundation conservation bracelet. Every bracelet directly supports the operation of The Bávaro Reef Foundation and contributes to the protection, restoration, and monitoring of Punta Cana’s marine ecosystems.',
        "Your visit doesn't just create memories. It helps create a healthier ocean.",
      ],
      // «TAMBIEN PARA» — la pulsera da acceso al museo, así que si el museo
      // abre el 15 de noviembre, la pulsera tampoco se vende antes.
      // [2026-12-03, Melvin] Abierto desde el 15/11.
      lanzamiento: 'Now open',
      foto: 'marine-park-pulsera',
      fotoAlt: 'Guests tying coral fragments to a nursery structure on deck',
    },
    {
      numero: '02',
      titulo: 'Coral Restoration',
      claim: "Growing Tomorrow's Reefs Today",
      parrafos: [
        'Our marine biologists cultivate corals year-round using scientifically managed nurseries before transplanting them onto restoration sites throughout the Marine Park. Every new colony strengthens the reef and creates new habitat for marine life.',
      ],
      checks: ['Coral nurseries', 'Reef restoration projects', 'Long-term scientific monitoring'],
      foto: 'marine-park-coral',
      fotoAlt: 'Staghorn coral growing on one of the nursery trees',
    },
    {
      numero: '03',
      titulo: 'Green Sea Turtle Conservation',
      claim: "Protecting One of the Dominican Republic's Greatest Success Stories",
      parrafos: [
        "Years of conservation work have helped establish one of the country's most important Green Sea Turtle populations. Through habitat protection, education, and continuous monitoring, we're helping ensure future generations can experience these incredible animals in the wild.",
      ],
      foto: 'marine-park-tortuga',
      fotoAlt: 'A green sea turtle swimming in the shallow turquoise water',
    },
    {
      numero: '04',
      titulo: 'Artificial Reefs',
      claim: 'Building New Homes Beneath the Sea',
      parrafos: [
        'Our artificial reefs create shelter for juvenile fish, increase biodiversity, and strengthen marine ecosystems. Today, these restoration sites have become some of the richest underwater habitats in the entire reef system, attracting an extraordinary variety of marine life.',
      ],
      checks: ['Fish nursery habitats', 'Increased biodiversity', 'Healthier coral ecosystems'],
      foto: 'marine-park-arrecife',
      fotoAlt: 'Artificial reef blocks on the seabed, surrounded by fish',
    },
    // [2026-11-19, Sr. Fernando, Gerencia: «añadir otro punto en marine park: 05
    // Marine Monitoring & Patrols…»] Texto y ✓ literales suyos.
    // ⚠️ FOTO PROVISIONAL: él pidió al equipo una foto con el medidor de
    // velocidad en la yola. Mientras llega, la del área protegida (tortuga con
    // snorkelistas), que en esta página no salía. Al llegar, cambiar `foto`.
    {
      numero: '05',
      titulo: 'Marine Monitoring & Patrols',
      claim: "Protecting Bávaro’s Reef and Our Beloved Sea Turtles",
      parrafos: [
        "Years of conservation work helped lay the groundwork for the Bávaro Reef Lagoon’s official designation by the Ministry of Environment. Following that milestone and agreements signed with the Dominican Republic’s Ministry of Environment and Natural Resources, two park rangers joined a joint program run by the Ministry and the Bávaro Reefs Foundation. They patrol the lagoon daily to protect its habitats and marine wildlife, with special attention to our beloved sea turtles.",
      ],
      checks: [
        'Daily patrols across the reef lagoon',
        'Protection of marine habitats and biodiversity',
        'Special attention to sea turtles',
      ],
      foto: 'fundacion-area-protegida',
      fotoAlt: 'A sea turtle swimming next to snorkelers in the reef lagoon',
    },
  ] satisfies BloqueMarinePark[],
})
