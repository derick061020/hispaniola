import { t } from '@/lib/i18n'

// ────────────────────────────────────────────────────────────────────
// ALT, TITLE Y CAPTION DE CADA FOTO — «Guía SEO de fotografías»
// ────────────────────────────────────────────────────────────────────
//
// [2026-11-27, Sr. Fernando en Gerencia] Mandó la «Guía SEO de fotografías»
// (textos por experiencia y protocolo de publicación) y pidió «actualizar
// todas las fotografías y videos en base a ese listado… son todas las fotos
// de todos los apartados, cada una en la línea que define el documento».
//
// Qué se hizo y por qué:
//   · Cada foto de las 8 secciones del documento (Caribbean Escape, Coral
//     Quest, Private Boats, Party Boat, Fiesta on Deck Latin y Afro, Weddings,
//     Corporate) se MIRÓ una a una y se le dio la línea de la guía que
//     corresponde a lo que SE VE. La guía lo exige: «no usar una descripción
//     si la actividad, el lugar o el servicio no aparecen en la imagen». Donde
//     ninguna línea encaja, el alt es propio, en el mismo estilo.
//   · Una foto que sale en varias páginas tiene UN solo alt (es un archivo):
//     por eso los alts de las compartidas no nombran el tour.
//   · Los nombres de archivo pasaron a ser descriptivos (inglés, guiones,
//     .webp). Las rutas viejas redirigen con 301: ver
//     scripts/fotos-renombradas.json, que lee genera-htaccess.mjs. Las fotos
//     byte a byte idénticas que vivían con dos o tres nombres quedaron en UNO.
//   · `title` identifica la foto («qué – sección», como el ejemplo de la guía);
//     NO se traduce. `alt` y `caption` sí pasan por el diccionario (es.ts).
//   · `caption` solo donde añade contexto; se ve en el visor de la galería.
//
// La clave es la ruta dentro de /fotos sin extensión (las de Fiesta on Deck
// llevan `fiesta-on-deck/`). Las que no están aquí se pintan como antes.

export type FotoSeo = { alt: string; title: string; caption?: string }

// [2026-12-03, Melvin] Ningún alt ni caption dice ya «protected» (reefs,
// waters): la empresa no afirma que la zona sea un área protegida. El NOMBRE
// de archivo `sea-turtle-punta-cana-protected-waters` se queda: es una URL ya
// publicada y renombrarla obligaría a otra redirección 301.
export const FOTOS_SEO: Record<string, FotoSeo> = {
  "caribbean-escape-guided-snorkeling-bavaro": { alt: "Guided snorkeling on the Caribbean Escape tour in Bávaro", title: "Guided snorkeling in Bávaro – Caribbean Escape" },
  "guided-snorkeling-coral-reef-bavaro": { alt: "Guided snorkeling in the coral reefs of Bávaro", title: "Guided snorkeling – Caribbean Escape", caption: "Snorkel among sergeant majors and brain coral on the reefs of Bávaro, with a guide in the water." },
  "couple-coconuts-beach-punta-cana": { alt: "Couple relaxing with fresh coconuts on a beach in Punta Cana", title: "Beach stop – Caribbean Escape" },
  "snorkelers-coral-reef-bavaro": { alt: "Snorkelers exploring the coral reefs of Bávaro", title: "Snorkeling over the reef – Hispaniola Aquatic Adventures" },
  "tropical-fish-coral-reef-bavaro": { alt: "Tropical fish swimming around Bávaro coral reefs", title: "Tropical fish – Caribbean Escape" },
  "angelfish-coral-nursery-snorkeling-bavaro": { alt: "Angelfish at a coral nursery while snorkeling in Bávaro", title: "Coral nursery – Caribbean Escape", caption: "The coral nurseries of Bávaro grow fragments that are later replanted on the reef." },
  "natural-pools-bavaro-punta-cana": { alt: "Guests enjoying the natural pools in Bávaro Punta Cana", title: "Natural pools – Hispaniola Aquatic Adventures", caption: "Waist-deep, crystal-clear water at the natural pools of Bávaro, one of the stops of the day." },
  "floating-kitchen-seafood-lunch-punta-cana": { alt: "Fresh seafood lunch prepared on a floating kitchen in Punta Cana", title: "Floating kitchen – Caribbean Escape", caption: "Lunch is grilled to order in our floating kitchen and served on board." },
  "seafood-lunch-aboard-catamaran-punta-cana": { alt: "Guests enjoying a fresh seafood lunch aboard a catamaran in Punta Cana", title: "Seafood lunch on board – Caribbean Escape" },
  "couple-catamaran-cruise-punta-cana": { alt: "Couple enjoying a Caribbean catamaran cruise in Punta Cana", title: "Couples on board – Caribbean Escape" },
  "small-group-catamaran-punta-cana": { alt: "Small group catamaran experience in Punta Cana", title: "Small group – Caribbean Escape" },
  "sea-turtle-punta-cana-protected-waters": { alt: "Sea turtle swimming in the waters of Punta Cana", title: "Sea turtle – Hispaniola Aquatic Adventures", caption: "Sea turtles are often spotted in the waters off Bávaro." },
  "guests-coral-nursery-tanks-punta-cana": { alt: "Guests learning about coral restoration at nursery tanks in Punta Cana", title: "Coral restoration visit – Caribbean Escape" },
  "sailing-catamaran-palm-beach-punta-cana": { alt: "Catamaran anchored off a palm-lined beach in Punta Cana with guests on deck", title: "Catamaran at the beach – Hispaniola Aquatic Adventures" },
  "santa-maria-catamaran-group-punta-cana": { alt: "Group of guests cheering aboard the Santa Maria catamaran in Punta Cana", title: "Santa Maria catamaran – Caribbean Escape" },
  "catamaran-guests-anchored-beach-bavaro": { alt: "Catamaran with guests anchored near the beach in Bávaro", title: "Catamaran anchored – Caribbean Escape" },
  "guests-tasting-seafood-boat-punta-cana": { alt: "Guests tasting fresh seafood aboard a boat in Punta Cana", title: "Seafood tasting – Caribbean Escape" },
  "coral-quest-artificial-reef-tropical-fish": { alt: "Tropical fish at the artificial reef on the Coral Quest tour", title: "Artificial reef – Coral Quest" },
  "artificial-reef-tropical-fish-punta-cana": { alt: "Tropical fish around an artificial reef in Punta Cana", title: "Artificial reef – Coral Quest", caption: "Artificial reef structures give shelter to schools of grunts and snappers in the marine park." },
  "coral-nursery-snorkeling-bavaro": { alt: "Coral nursery snorkeling experience in Bávaro", title: "Coral nursery – Coral Quest", caption: "Snorkelers visit the coral trees where new fragments grow before being replanted." },
  "kids-guided-snorkeling-punta-cana": { alt: "Kids enjoying a guided snorkeling experience in Punta Cana", title: "Kids snorkeling – Coral Quest" },
  "snorkeler-coral-reef-wall-bavaro": { alt: "Guest snorkeling along a coral reef wall in Bávaro", title: "Reef snorkeling – Coral Quest" },
  "sea-turtles-shallow-water-punta-cana": { alt: "Sea turtles swimming in the shallow waters of Punta Cana", title: "Sea turtles – Hispaniola Aquatic Adventures" },
  "marine-conservation-education-punta-cana": { alt: "Marine conservation educational experience in Punta Cana", title: "Marine conservation talk – Coral Quest", caption: "Before sailing, a marine biologist explains how corals are rescued and grown in the nursery tanks." },
  "guide-showing-coral-family-catamaran": { alt: "Guide showing a coral fragment to a family aboard a catamaran in Punta Cana", title: "Coral talk on board – Coral Quest" },
  "coral-nursery-tanks-visitors-punta-cana": { alt: "Visitors at the coral nursery tanks of a marine conservation center in Punta Cana", title: "Coral nursery tanks – Coral Quest" },
  "kid-catamaran-ladder-snorkeling-punta-cana": { alt: "Kid climbing down the catamaran ladder to snorkel in Punta Cana", title: "Into the water – Coral Quest" },
  "family-catamaran-excursion-punta-cana": { alt: "Family catamaran excursion in Punta Cana", title: "Family lunch on board – Coral Quest" },
  "coral-restoration-exhibit-punta-cana": { alt: "Outdoor coral restoration exhibit with nursery structures in Punta Cana", title: "Coral restoration exhibit – Coral Quest" },
  "kids-coral-reef-restoration-punta-cana": { alt: "Kids helping with a coral reef restoration project in Punta Cana", title: "Coral restoration – Coral Quest", caption: "Young guests help attach coral fragments to a nursery frame that will go back to the reef." },
  "private-catamaran-charter-palm-beach-punta-cana": { alt: "Private catamaran charter off a palm beach in Punta Cana", title: "Private catamaran charter – Private Boats" },
  "customized-private-boat-celebration-punta-cana": { alt: "Customized private boat celebration in Punta Cana", title: "Decorated private boat – Private Boats", caption: "Drapes and bunting on the bow: the boat is decorated for the group’s celebration." },
  "private-catamaran-cruise-bavaro-coast": { alt: "Group cruising the Bávaro coast aboard a private catamaran", title: "Cruising the coast – Private Boats" },
  "friends-coconuts-beach-private-boat-punta-cana": { alt: "Private boat cruise for groups of friends in Punta Cana", title: "Friends at the beach – Private Boats" },
  "guests-natural-pool-private-catamarans-bavaro": { alt: "Guests gathered in the natural pool of Bávaro beside private catamarans", title: "Natural pool stop – Private Boats" },
  "private-catamaran-waterslide-punta-cana": { alt: "Private party catamaran with waterslide in Punta Cana", title: "Waterslide – Private Boats", caption: "The waterslide goes straight from the deck into the Caribbean." },
  "friends-lunch-private-catamaran-punta-cana": { alt: "Friends enjoying a freshly prepared lunch aboard a private catamaran in Punta Cana", title: "Lunch on board – Private Boats" },
  "crew-serving-lobster-private-catamaran": { alt: "Crew serving grilled lobster to guests aboard a private catamaran in Punta Cana", title: "Lobster service – Hispaniola Aquatic Adventures" },
  "large-group-natural-pool-punta-cana": { alt: "Large group in the natural pool of Punta Cana with catamarans anchored behind", title: "Natural pool – Private Boats" },
  "group-party-hats-private-catamaran-punta-cana": { alt: "Group with party hats and leis celebrating aboard a private catamaran in Punta Cana", title: "Party hats on board – Hispaniola Aquatic Adventures" },
  "aerial-private-sailing-catamaran-punta-cana": { alt: "Aerial view of a private sailing catamaran with guests in Punta Cana", title: "Aerial view – Private Boats" },
  "friends-private-catamaran-rainbow-punta-cana": { alt: "Friends on the bow of a private catamaran under a rainbow in Punta Cana", title: "Rainbow on board – Private Boats" },
  "group-coconuts-beach-punta-cana": { alt: "Group of friends raising fresh coconuts on a beach in Punta Cana", title: "Coconuts at the beach – Private Boats" },
  "decorated-private-catamaran-palm-beach": { alt: "Group aboard a decorated private catamaran off a palm-lined beach in Punta Cana", title: "Decorated catamaran – Private Boats" },
  "private-catamaran-charter-punta-cana": { alt: "Private catamaran charter in Punta Cana", title: "Private catamaran charter – Private Boats" },
  "bride-guests-private-catamaran-punta-cana": { alt: "Bride and guests celebrating aboard a private catamaran in Punta Cana", title: "Wedding group on board – Private Boats" },
  "party-boat-punta-cana": { alt: "Guests dancing and celebrating with champagne on a private party boat catamaran in Punta Cana", title: "Private party boat – Events & Party Boats" },
  "large-group-catamaran-party-punta-cana": { alt: "Large group catamaran party in Punta Cana", title: "Large group – Events & Party Boats" },
  "group-snorkeling-party-boat-punta-cana": { alt: "Group snorkeling together during a party boat trip in Punta Cana", title: "Snorkel stop – Events & Party Boats" },
  "champagne-toast-private-party-catamaran": { alt: "Champagne toast aboard a private party catamaran", title: "Champagne toast – Events & Party Boats" },
  "private-party-boat-experience-punta-cana": { alt: "Private party boat experience in Punta Cana", title: "Party on deck – Events & Party Boats" },
  "floating-bar-natural-pool-punta-cana": { alt: "Guests at a floating bar in the natural pool of Punta Cana", title: "Floating bar – Events & Party Boats" },
  "aerial-party-boat-reef-punta-cana": { alt: "Aerial view of a decorated party boat over the reef in Punta Cana", title: "Aerial view – Events & Party Boats" },
  "guests-dancing-caribbean-party-boat": { alt: "Guests dancing aboard a Caribbean party boat", title: "Dancing on board – Events & Party Boats" },
  "guests-buffet-party-boat-punta-cana": { alt: "Guests serving themselves from the buffet aboard a Punta Cana party boat", title: "Buffet on board – Events & Party Boats" },
  "crew-dancing-guests-party-boat-punta-cana": { alt: "Hispaniola crew member dancing with guests aboard a Punta Cana party boat", title: "Crew and guests – Events & Party Boats" },
  "party-boat-deck-decorations-punta-cana": { alt: "Guests celebrating under custom deck decorations on a Punta Cana party boat", title: "Decorated deck – Events & Party Boats" },
  "bachelorette-party-boat-champagne-punta-cana": { alt: "Bachelorette party boat in Punta Cana", title: "Bachelorette party – Events & Party Boats" },
  "guests-dancing-crew-party-boat-deck": { alt: "Guests dancing on deck with the crew aboard a party boat in Punta Cana", title: "Birthdays card – Events & Party Boats" },
  "floating-bar-guests-natural-pool": { alt: "Guests around a floating bar in the natural pool of Punta Cana", title: "Bachelor / Bachelorette card – Events & Party Boats" },
  "event-buffet-catamaran-deck-punta-cana": { alt: "Guests at the buffet on the deck of an event catamaran in Punta Cana", title: "Corporate card – Events & Party Boats" },
  "grilled-lobster-fish-octopus-platter-catamaran": { alt: "Grilled lobster, fish and octopus platter served aboard a catamaran in Punta Cana", title: "Seafood platter – Hispaniola Aquatic Adventures" },
  "seafood-platter-catamaran-deck-sea-view": { alt: "Grilled seafood platter with lobster on a catamaran deck overlooking the sea", title: "Seafood on deck – Hispaniola Aquatic Adventures" },
  "lobster-fish-calamari-plate-catamaran": { alt: "Grilled lobster, fish steak and calamari plate aboard a catamaran", title: "Lobster and calamari – Hispaniola Aquatic Adventures" },
  "grilled-lobster-chicken-skewers-catamaran": { alt: "Grilled lobster tails and chicken skewers served aboard a catamaran", title: "Lobster and skewers – Hispaniola Aquatic Adventures" },
  "onboard-buffet-guests-catamaran-punta-cana": { alt: "Guests at the onboard buffet of an event catamaran in Punta Cana", title: "Onboard buffet – Hispaniola Aquatic Adventures" },
  "canape-platter-onboard-buffet": { alt: "Canapé platter at the onboard buffet of a catamaran in Punta Cana", title: "Canapés – Hispaniola Aquatic Adventures" },
  "sushi-rolls-canapes-catamaran-punta-cana": { alt: "Sushi rolls and canapés served aboard a catamaran in Punta Cana", title: "Sushi and canapés – Hispaniola Aquatic Adventures" },
  "chef-ceviche-cups-onboard-buffet": { alt: "Chef preparing ceviche cups at an onboard buffet in Punta Cana", title: "Ceviche cups – Hispaniola Aquatic Adventures" },
  "lobster-skewers-plate-sea-view-catamaran": { alt: "Grilled lobster and skewers plate with sea views aboard a catamaran", title: "Lobster with a view – Hispaniola Aquatic Adventures" },
  "grilled-lobster-mixed-skewers-plate": { alt: "Grilled lobster and mixed skewers plate served on board in Punta Cana", title: "Lobster and mixed skewers – Hispaniola Aquatic Adventures" },
  "pre-wedding-boat-party-punta-cana": { alt: "Pre-wedding boat party in Punta Cana", title: "Pre-wedding party – Weddings", caption: "The bride and her bridesmaids on the bow, the day before the wedding." },
  "wedding-ceremony-private-catamaran-punta-cana": { alt: "Wedding ceremony aboard a private catamaran", title: "Ceremony on board – Weddings", caption: "Chairs, an aisle and a floral arch on the upper deck: the ceremony happens at sea." },
  "bride-groom-wedding-catamaran-punta-cana": { alt: "Bride and groom aboard a Caribbean wedding catamaran", title: "Bride and groom – Weddings" },
  "wedding-guests-matching-shirts-beach-punta-cana": { alt: "Destination wedding guests in matching shirts with the bride and groom on a beach in Punta Cana", title: "Wedding guests – Weddings" },
  "couple-heart-sand-beach-punta-cana": { alt: "Couple kissing beside a heart drawn in the sand on a Punta Cana beach", title: "Romance on the beach – Weddings" },
  "bride-bridesmaids-sashes-punta-cana": { alt: "Bride and bridesmaids in matching sashes celebrating in Punta Cana", title: "Bride squad – Weddings" },
  "group-celebration-signs-beach-punta-cana": { alt: "Group celebration with handmade signs on a beach in Punta Cana", title: "Group at the beach – Weddings" },
  "large-group-bow-private-catamaran-punta-cana": { alt: "Large group celebrating on the bow of a private catamaran in Punta Cana", title: "Group on the bow – Weddings" },
  "large-group-natural-pool-catamarans-bavaro": { alt: "Large group in the natural pool of Bávaro with catamarans anchored behind", title: "Natural pool – Weddings" },
  "large-group-catamaran-dusk-punta-cana": { alt: "Large group celebrating at dusk aboard a catamaran in Punta Cana", title: "Evening on board – Weddings" },
  "guests-drinks-natural-pool-punta-cana": { alt: "Guests enjoying drinks in the natural pool of Punta Cana", title: "Drinks in the pool – Weddings" },
  "couple-underwater-kiss-snorkeling-punta-cana": { alt: "Couple sharing an underwater kiss while snorkeling in Punta Cana", title: "Underwater kiss – Weddings" },
  "natural-pool-crowd-catamarans-punta-cana": { alt: "Guests in the natural pool of Punta Cana with catamarans anchored nearby", title: "Ceremony card – Weddings" },
  "couple-coconuts-beach-catamaran-punta-cana": { alt: "Couple walking hand in hand on a Punta Cana beach with their catamaran behind", title: "Couple card – Weddings" },
  "group-toast-beach-signs-punta-cana": { alt: "Group of friends toasting with coconuts on a beach in Punta Cana", title: "Beach party card – Weddings" },
  "corporate-catamaran-event-punta-cana": { alt: "Corporate catamaran event in Punta Cana", title: "Corporate group – Corporate & MICE", caption: "A company group in matching shirts on the bow of a private catamaran." },
  "corporate-incentive-trip-private-catamaran": { alt: "Corporate incentive trip aboard a private catamaran", title: "Incentive trip – Corporate & MICE" },
  "large-corporate-boat-event-punta-cana": { alt: "Large corporate boat event in Punta Cana", title: "Large event – Corporate & MICE" },
  "large-group-bow-catamaran-punta-cana": { alt: "Large group celebrating on the bow of a catamaran in Punta Cana", title: "Group on the bow – Corporate & MICE" },
  "corporate-event-catering-private-catamaran": { alt: "Corporate event catering aboard a private catamaran", title: "Catering – Corporate & MICE" },
  "guests-buffet-plates-corporate-event": { alt: "Guests with plates from the onboard buffet at a corporate event in Punta Cana", title: "Buffet plates – Corporate & MICE" },
  "group-personalized-life-rings-event-punta-cana": { alt: "Group photo with personalized life rings at a private event in Punta Cana", title: "Personalized event – Corporate & MICE" },
  "team-building-boat-experience-punta-cana": { alt: "Team building boat experience in Punta Cana", title: "Team building – Corporate & MICE" },
  "event-catamaran-banquet-tables-punta-cana": { alt: "Banquet tables set on the covered deck of an event catamaran in Punta Cana", title: "Banquet deck – Corporate & MICE" },
  "corporate-team-bow-private-catamaran": { alt: "Corporate team celebrating on the bow of a private catamaran in Punta Cana", title: "Incentives card – Corporate & MICE" },
  "canape-buffet-event-catamaran-deck": { alt: "Guests at a canapé buffet on the covered deck of an event catamaran", title: "Team building card – Corporate & MICE" },
  "ceviche-cups-canapes-event-buffet": { alt: "Ceviche cups and canapés at an onboard event buffet in Punta Cana", title: "Cocktail card – Corporate & MICE" },
  "fruit-skewers-onboard-catering": { alt: "Fresh fruit skewers at an onboard catering buffet", title: "Fruit skewers – Corporate & MICE" },
  "croquettes-onboard-catering-buffet": { alt: "Golden croquettes in a chafing dish at an onboard catering buffet", title: "Croquettes – Corporate & MICE" },
  "grilled-lobster-tray-onboard-catering": { alt: "Tray of grilled lobster at an onboard catering buffet", title: "Lobster tray – Corporate & MICE" },
  "catering-buffet-line-guests-on-board": { alt: "Guests serving themselves at a catering buffet line on board", title: "Buffet line – Corporate & MICE" },
  "plate-lobster-sushi-onboard-buffet": { alt: "Plate with lobster, sushi and skewers from an onboard buffet", title: "Buffet plate – Corporate & MICE" },
  "serving-grilled-lobster-onboard-buffet": { alt: "Grilled lobster being served from a chafing dish on board", title: "Serving lobster – Corporate & MICE" },
  "fiesta-on-deck/guests-dancing-caribbean-music-fiesta-on-deck": { alt: "Guests dancing to Caribbean music aboard Fiesta on Deck", title: "Dancing on deck – Fiesta on Deck Afro Caribbean" },
  "fiesta-on-deck/afro-caribbean-classic-menu-illustrative": { alt: "Illustrative image of the Afro Caribbean Classic menu: jerk chicken wings, mini burgers, beef empanadas, fries and beef skewers", title: "Afro Caribbean Classic menu – Fiesta on Deck Afro Caribbean" },
  "fiesta-on-deck/aerial-afro-caribbean-party-boat-punta-cana": { alt: "Aerial view of the Afro Caribbean party boat in Punta Cana", title: "From above – Fiesta on Deck Afro Caribbean" },
  "fiesta-on-deck/friends-coconuts-afro-caribbean-party-boat": { alt: "Two friends with fresh coconuts aboard an Afro Caribbean party boat in Punta Cana", title: "Friends on deck – Fiesta on Deck Afro Caribbean" },
  "fiesta-on-deck/three-friends-fiesta-on-deck-party-boat": { alt: "Three friends posing aboard a Fiesta on Deck party boat in Punta Cana", title: "The crew – Fiesta on Deck Afro Caribbean" },
  "fiesta-on-deck/guests-fresh-coconuts-party-catamaran": { alt: "Guests with fresh coconuts on the deck of a party catamaran in Punta Cana", title: "Fresh coconuts – Fiesta on Deck Afro Caribbean" },
  "fiesta-on-deck/afro-caribbean-group-celebration-punta-cana": { alt: "Afro Caribbean group celebration in Punta Cana", title: "Celebrating – Fiesta on Deck Afro Caribbean" },
  "fiesta-on-deck/rum-fresh-coconut-party-boat": { alt: "Rum poured into a fresh coconut aboard a Punta Cana party boat", title: "Coco loco – Fiesta on Deck Afro Caribbean" },
  "fiesta-on-deck/group-bow-afro-caribbean-party-boat": { alt: "Group celebrating on the bow of an Afro Caribbean party boat over turquoise water", title: "On the bow – Fiesta on Deck Afro Caribbean" },
  "fiesta-on-deck/fries-shrimp-skewers-wings-party-boat": { alt: "Fries, shrimp skewers and chicken wings served aboard a Hispaniola party boat", title: "Food on board – Fiesta on Deck" },
  "fiesta-on-deck/fiesta-on-deck-party-boat-aerial-punta-cana": { alt: "Fiesta on Deck party boat sailing over turquoise water in Punta Cana", title: "Hero video poster – Fiesta on Deck Afro Caribbean" },
  "fiesta-on-deck/afro-caribbean-party-boat-real-group-reel": { alt: "Guests from a real Afro Caribbean party boat group in Punta Cana", title: "Real day reel poster – Fiesta on Deck Afro Caribbean" },
  "fiesta-on-deck/latin-party-boat-experience-punta-cana": { alt: "Latin party boat experience in Punta Cana", title: "Arms up – Fiesta on Deck Latin Party" },
  "fiesta-on-deck/group-celebration-fiesta-on-deck-latin-party": { alt: "Group celebration aboard Fiesta on Deck Latin Party", title: "Tremendo coro – Fiesta on Deck Latin Party" },
  "fiesta-on-deck/friends-cowboy-hats-latin-party-boat": { alt: "Friends in cowboy hats aboard a Latin party boat in Punta Cana", title: "Cowboy hats – Fiesta on Deck Latin Party" },
  "fiesta-on-deck/guest-cowboy-hat-latin-party-boat": { alt: "Guest in a cowboy hat smiling aboard a Latin party boat in Punta Cana", title: "Despedida – Fiesta on Deck Latin Party" },
  "fiesta-on-deck/friends-hats-coconuts-private-catamaran": { alt: "Friends in cowboy hats with fresh coconuts aboard a private catamaran in Punta Cana", title: "Coconuts on board – Fiesta on Deck Latin Party" },
  "fiesta-on-deck/private-latin-boat-party-punta-cana": { alt: "Private Latin boat party in Punta Cana", title: "Private party – Fiesta on Deck Latin Party" },
  "fiesta-on-deck/friends-cowboy-hats-drinks-party-boat": { alt: "Friends in cowboy hats enjoying drinks aboard a party boat in Punta Cana", title: "Drinks on board – Fiesta on Deck Latin Party" },
  "fiesta-on-deck/large-group-latin-party-boat-turquoise-water": { alt: "Large group aboard a Latin party boat over turquoise water in Punta Cana", title: "Agua de Saona – Fiesta on Deck Latin Party" },
  "fiesta-on-deck/guest-dancing-latin-party-boat-punta-cana": { alt: "Guests dancing to Latin music aboard a Caribbean catamaran", title: "Hero video poster – Fiesta on Deck Latin Party" },
  "fiesta-on-deck/latin-party-menu-illustrative": { alt: "Illustrative image of the Latin Party menu: chicken and cheese empanadas, chicken skewers, quesadillas, shrimp-stuffed yuca and fried yuca", title: "Latin Party menu – Fiesta on Deck Latin Party" },
  "flota-maite": { alt: "Maite private catamaran rental in Punta Cana", title: "Maite – Private Boats" },
  "flota-follow-your-dreams": { alt: "Follow Your Dreams private boat in Punta Cana", title: "Follow Your Dreams – Private Boats" },
  "flota-santa-maria": { alt: "Santa Maria private catamaran with waterslide in Punta Cana", title: "Santa Maria – Private Boats" },
  "flota-grandma": { alt: "Aerial view of the GrandMa catamaran with guests on deck in Punta Cana", title: "GrandMa – Private Boats" },
  "flota-forever-teresa": { alt: "Forever Teresa catamaran sailing over turquoise water in Punta Cana", title: "Forever Teresa – Private Boats" },
  "flota-karaya": { alt: "Karaya, the two-level event catamaran, anchored in Punta Cana", title: "Karaya – Corporate & MICE" },
  // ── [2026-12-18, Gerencia (Sr. Fernando), «Semana 2 SEO», sección Alt text] ──
  // 171 de 248 imágenes de la portada y las 4 fichas salían con alt vacío. Las
  // 3 de arriba (portada) llevan ya el alt que propone el documento; estas son
  // las que faltaban. Las de galería se escribieron MIRANDO cada foto: una
  // frase corta con lo que se ve, el tour y el lugar, sin repetir ninguna.
  // catamaran-recorte y footer-oceano se quedan con alt="" a propósito
  // (decorativas, lo dice el documento).
  "hero-video-poster": { alt: "Hispaniola catamaran sailing off Bávaro, Punta Cana", title: "Hero – Hispaniola Aquatic Adventures" },
  "banner-reserva-directo-aerea": { alt: "Aerial view of a Hispaniola catamaran in Punta Cana", title: "Book direct – Hispaniola Aquatic Adventures" },
  "langosta": { alt: "Whole lobster for the lunch upgrade", title: "Lobster upgrade – Saona Island" },
  "galeria-isla-saona-1": { alt: "Couple standing in turquoise water off Saona Island", title: "Turquoise water – Saona Island" },
  "galeria-isla-saona-2": { alt: "Guests on the deck of a catamaran anchored off Saona Island", title: "Catamaran at anchor – Saona Island" },
  "galeria-isla-saona-3": { alt: "Aerial view of a boat and swimmers in the shallow water of Saona Island", title: "Aerial view – Saona Island" },
  "galeria-isla-saona-4": { alt: "Guest in a sun hat leaning on a palm tree on a Saona Island beach", title: "Beach and palms – Saona Island" },
  "galeria-isla-saona-5": { alt: "Guests serving themselves from the beach buffet on Saona Island", title: "Beach buffet – Saona Island" },
  "galeria-isla-saona-6": { alt: "Guests dancing in a line on deck on the way to Saona Island", title: "Dancing on deck – Saona Island" },
  "galeria-isla-saona-7": { alt: "Guests having lunch at a long table on Saona Island", title: "Lunch on the island – Saona Island" },
  "galeria-isla-saona-8": { alt: "Guests in life jackets on the speedboat to Saona Island", title: "Speedboat ride – Saona Island" },
  "galeria-isla-saona-9": { alt: "Snorkelers swimming over starfish in the natural pool, Saona Island tour", title: "Starfish in the natural pool – Saona Island" },
  "galeria-isla-saona-10": { alt: "Guest posing underwater in clear water on the Saona Island tour", title: "Underwater – Saona Island" },
  "galeria-isla-saona-11": { alt: "Guest with a plate of food at the buffet on Saona Island", title: "Buffet plate – Saona Island" },
  "galeria-semi-privado-1-v2": { alt: "Guests at the coral nursery tanks before the Caribbean Escape tour, Bávaro", title: "Coral nursery tanks – Caribbean Escape" },
  "galeria-semi-privado-2-v2": { alt: "Couple with drinks on deck on the Caribbean Escape catamaran, Bávaro", title: "Drinks on deck – Caribbean Escape" },
  "galeria-semi-privado-3": { alt: "Group with raised arms on Coconut Beach on the Caribbean Escape tour", title: "Coconut Beach – Caribbean Escape" },
  "galeria-semi-privado-5-v2": { alt: "Guests with seafood plates from the floating kitchen on the Caribbean Escape tour", title: "Floating kitchen plates – Caribbean Escape" },
  "galeria-snorkel-lovers-1": { alt: "Staghorn coral growing in the coral nursery on the Coral Quest tour, Bávaro", title: "Coral nursery – Coral Quest" },
  "galeria-snorkel-lovers-2-v2": { alt: "Diver next to a statue at the underwater museum on the Coral Quest tour", title: "Underwater museum – Coral Quest" },
  "galeria-snorkel-lovers-3": { alt: "Fish sheltering in the artificial reef blocks on the Coral Quest tour", title: "Artificial reef blocks – Coral Quest" },
  "galeria-snorkel-lovers-5": { alt: "Snorkeler among sergeant majors over brain coral on the Coral Quest tour", title: "Brain coral – Coral Quest" },
  "galeria-charter-privado-1-v2": { alt: "Crew member serving a tray of grilled lobster on a private catamaran charter", title: "Lobster tray – Private Boats" },
  "galeria-charter-privado-2": { alt: "Friends holding fresh coconuts on the beach on a private charter, Punta Cana", title: "Coconuts on the beach – Private Boats" },
  "galeria-charter-privado-3": { alt: "Guests at lunch tables on the deck of a private catamaran, Punta Cana", title: "Lunch on deck – Private Boats" },
  "galeria-charter-privado-5": { alt: "Bride and friends cheering on a private boat charter in Punta Cana", title: "Wedding party – Private Boats" },
  "galeria-charter-privado-6-v2": { alt: "Group toasting with coconuts on a beach, private catamaran anchored behind", title: "Beach toast – Private Boats" },
  "galeria-charter-privado-7-v2": { alt: "Group with drinks in the natural pool on a private charter, Punta Cana", title: "Natural pool – Private Boats" },
  // [2026-12-17] Fotos de dron de cada barco (Gerencia 17/12). Las de la
  // galería de /fleet llevan su alt en data/flota.ts.
  "flota-santa-maria-dron": { alt: "Aerial view of the Santa Maria private catamaran under way in Punta Cana", title: "Santa Maria – Fleet" },
  "flota-forever-teresa-dron": { alt: "Aerial view of the Forever Teresa catamaran at anchor in Punta Cana", title: "Forever Teresa – Fleet" },
  "flota-maite-dron": { alt: "Aerial view of the Maite sailing catamaran at anchor in Punta Cana", title: "Maite – Fleet" },
  "flota-joker-dron": { alt: "Joker two-deck catamaran with its slide, anchored in Punta Cana", title: "Joker – Fleet" },
  "flota-karaya-dron": { alt: "Aerial view of Karaya, the two-level event catamaran, anchored in Punta Cana", title: "Karaya – Fleet" },
  "charter-maite-dron": { alt: "Aerial view of the Maite private sailing catamaran in Punta Cana", title: "Maite – Private Boats" },
  "charter-santa-maria-dron-navegando": { alt: "Aerial view of the Santa Maria private catamaran under way with guests on board in Punta Cana", title: "Santa Maria – Private Boats" },
  "charter-forever-teresa-dron": { alt: "Aerial view of the Forever Teresa private catamaran in Punta Cana", title: "Forever Teresa – Private Boats" },
  "charter-follow-your-dreams-dron": { alt: "Aerial view of the Follow Your Dreams private boat in Punta Cana", title: "Follow Your Dreams – Private Boats" },
  "plato-chicken-bodegon": { alt: "Grilled chicken breast with fries and vegetables", title: "Grilled chicken breast – menu" },
  "plato-fish-bodegon": { alt: "Grilled fish fillet with fries and vegetables", title: "Grilled fish fillet – menu" },
  "plato-mariscos": { alt: "Seafood plate with grilled lobster and shrimp skewers", title: "Seafood plate – menu" },
  "plato-carne": { alt: "Grilled beef, chicken and sausage plate with fries and vegetables", title: "Meat plate – menu" },
  "plato-surf-turf": { alt: "Surf and turf plate with grilled lobster and Angus beef", title: "Surf & Turf – menu" },
  "plato-vegetariano": { alt: "Vegetarian plate with pasta, grilled vegetables, tomato and cucumber", title: "Vegetarian plate – menu" },
  "plato-lasagna-vegetariana": { alt: "Vegetarian lasagna with steamed vegetables", title: "Vegetarian lasagna – menu" },
  "plato-lasagna-pollo": { alt: "Chicken lasagna served with a stuffed chicken breast", title: "Chicken lasagna – menu" },
  "plato-coctel-mariscos": { alt: "Seafood cocktail with fried calamari and plantain chips", title: "Seafood cocktail – menu" },
  "plato-kids-meal": { alt: "Kids meal with chicken fingers, mini burger, sausage and fries", title: "Kids meal – menu" },
}

/** Alt (traducido), title y caption (traducido) de una foto, o undefined si
 *  no está en el registro. `nombre` = ruta en /fotos sin `.webp`. */
export function seoFoto(nombre: string): FotoSeo | undefined {
  const s = FOTOS_SEO[nombre]
  if (!s) return undefined
  return { alt: t(s.alt), title: s.title, caption: s.caption ? t(s.caption) : undefined }
}

/** Atributos listos para un <img>: `{...atributosFoto('x', 'respaldo')}`. Sin
 *  registro, el alt es el respaldo (o vacío si la imagen es decorativa). */
export function atributosFoto(nombre: string, altRespaldo = ''): { alt: string; title?: string } {
  const s = seoFoto(nombre)
  return s ? { alt: s.alt, title: s.title } : { alt: altRespaldo }
}

// ── Vídeos ───────────────────────────────────────────────────────────────
// La guía pide título y aria-label también en los vídeos. Un <video> no tiene
// alt; el texto va en `title` y `aria-label` del propio vídeo (o del botón que
// lo abre). Clave = `src` del vídeo.
export const VIDEOS_SEO: Record<string, string> = {
  '/video/tours/caribbean-escape.mp4': 'Caribbean Escape catamaran and snorkeling tour in Punta Cana',
  '/video/tours/coral-quest.mp4': 'Coral Quest family snorkeling and coral reef tour in Punta Cana',
  '/video/private-boats.mp4': 'Private catamaran charter in Punta Cana',
  '/video/eventos/party-boat-galeria.mp4': 'Private party boat experience in Punta Cana',
  '/video/eventos/party-boat.mp4': 'Party boat celebration aboard a catamaran in Punta Cana',
  '/video/eventos/weddings-reel.mp4': 'Catamaran wedding celebration in Punta Cana',
  '/video/eventos/corporate.mp4': 'Corporate catamaran event in Punta Cana',
  '/video/reels-producto/reggies-review.mp4': 'Guest review of a private catamaran trip in Punta Cana',
  '/video/reels-producto/in-their-words.mp4': 'Guests describe their catamaran tour in Punta Cana',
  '/video/reels-producto/four-hours.mp4': 'Four hours aboard a catamaran in Punta Cana',
  '/video/reels-producto/honey-moon.mp4': 'Honeymoon catamaran trip in Punta Cana',
  '/video/reels-producto/first-time-snorkel.mp4': 'First-time snorkeling on the reefs of Bávaro',
  '/video/reels-producto/no-worries.mp4': 'A relaxed catamaran day in Punta Cana',
  '/video/reels-producto/coral-quest-cierre.mp4': 'Coral Quest marine park tour in Punta Cana',
  '/video/reels-producto/upcoming-wedding.mp4': 'Pre-wedding boat celebration in Punta Cana',
  '/video/reels-producto/private-boats-mice.mp4': 'Corporate and MICE events aboard private catamarans in Punta Cana',
  '/video/fiesta-on-deck/hero-loop.mp4': 'Afro Caribbean party boat in Punta Cana',
  '/video/fiesta-on-deck/hero-latin.mp4': 'Latin party boat experience in Punta Cana',
  '/video/fiesta-on-deck/reel-afro.mp4': 'A real day aboard the Fiesta on Deck Afro Caribbean party boat',
}

/** Título del vídeo (traducido) o el respaldo. Sirve para `title` y `aria-label`. */
export function tituloVideo(src: string, respaldo: string): string {
  const v = VIDEOS_SEO[src]
  return v ? t(v) : respaldo
}
