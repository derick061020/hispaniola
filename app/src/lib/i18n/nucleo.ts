/** [2026-08-19] EL IDIOMA DE LA WEB (no el de los correos).
 *
 *  Ojo con la confusión, porque son dos cosas distintas y ambas se llaman
 *  «idioma»:
 *
 *  * `lib/idioma.ts` → en qué idioma le ESCRIBE ODOO al cliente (los doce
 *    correos). Se guarda en su ficha y viaja al backend.
 *  * esto → en qué idioma LEE la web quien está navegando ahora mismo. No sale
 *    del navegador.
 *
 *  Hasta hoy el selector del topbar era decoración: movía un thumb y no
 *  cambiaba una sola palabra (está escrito en su propio comentario, y en
 *  PLAN-LANZAMIENTO.md como pendiente). El sitio nació en español, se tradujo
 *  entero a inglés en la v3 y el español quedó congelado en el tag
 *  `v3-pre-en` justo para este momento: es de ahí de donde sale la mayor parte
 *  del diccionario, con el copy original que escribió el cliente, no una
 *  traducción inventada.
 *
 *  ── POR QUÉ EL DICCIONARIO SE INDEXA POR EL TEXTO EN INGLÉS ──────────────
 *  Lo normal en i18n es inventar claves (`home.hero.titulo`) y tener dos
 *  ficheros de mensajes. Aquí sería un error caro: hay 3.300 textos repartidos
 *  en 17 ficheros de datos y 128 componentes, y renombrarlos todos a claves
 *  significaría reescribir el sitio entero, romper cada `git blame` y dejar el
 *  código ilegible (`{t('home.hero.titulo')}` no dice qué pone en pantalla).
 *
 *  Se indexa por el inglés, que ya está escrito. Ventajas concretas:
 *
 *  * El código sigue leyéndose: `{t('Book direct')}` dice lo que dice.
 *  * **Nada se rompe si falta una traducción**: `t()` devuelve el inglés. Un
 *    texto sin traducir sale en inglés en medio del español —feo, pero la
 *    página funciona—; con claves saldría `home.hero.titulo` en pantalla.
 *  * Añadir copy nuevo en inglés no obliga a tocar el diccionario para que el
 *    sitio siga en pie.
 *
 *  El precio: dos textos ingleses idénticos en contextos distintos comparten
 *  traducción. En este sitio no ha dado ningún problema (se revisó entero); el
 *  día que lo dé, ese texto concreto se desambigua con `tc()`. */
// [2026-12-01, auditoría de rendimiento pedida por Samuel] EL DICCIONARIO SE
// PIDE SOLO SI HACE FALTA. `es.ts` son 2.500 entradas, 380 KB de JS
// minificado: era el módulo más pesado del bundle y lo bajaba también quien lee
// en inglés, que es la mayoría. Ahora es un trozo aparte que se importa:
//   · al arrancar, si el idioma inicial es 'es' (main.tsx espera a
//     `preparaIdioma()` antes del primer render, así que nunca se pinta en
//     inglés a quien entra en español);
//   · al cambiar a español con el selector o con el traductor de Chrome
//     (`fijaIdiomaUI` espera al diccionario y LUEGO cambia: el remonte de
//     proveedor.tsx ya lo encuentra cargado).
// Mientras no está, `t()` devuelve el inglés: es su comportamiento de
// siempre para lo que no está en el diccionario.
let ES: Record<string, string> | null = null
let cargandoES: Promise<void> | null = null

function cargaES(): Promise<void> {
  if (ES) return Promise.resolve()
  cargandoES ??= import('./es').then((m) => {
    ES = m.ES
  })
  return cargandoES
}

/** Deja listo el diccionario del idioma inicial antes del primer render. */
export function preparaIdioma(): Promise<void> {
  return actual === 'es' ? cargaES() : Promise.resolve()
}

export type IdiomaUI = 'en' | 'es'

const CLAVE = 'hispaniola.idioma'

/** Se lee en cada `t()`, así que vive fuera de React: hay cientos de llamadas
 *  por render y pasarlas todas por un contexto sería un hook por componente
 *  para leer un valor que cambia una vez cada varios minutos. Quien tiene que
 *  enterarse del cambio es el árbol entero, y de eso se encarga el proveedor
 *  (`proveedor.tsx`) remontándolo. */
let actual: IdiomaUI = 'en'
const oyentes = new Set<() => void>()
/** El último idioma que se pidió, por si llega otro antes que el diccionario. */
let pedido: IdiomaUI = 'en'

/** [2026-10-13, Derick: «vuelve a dejar la página de Hispaniola tanto en
 *  español como en inglés, todo dependiendo del navegador del cliente»]
 *  Vuelve el comportamiento de antes del 03/10: el inglés es el idioma del
 *  sitio y el español se le da a quien lo trae en el navegador. Si el visitante
 *  elige a mano con el selector, manda su elección, por eso se mira primero el
 *  almacenamiento. (El 03/10 se había dejado la web solo en inglés.) */
//
// [2026-12-02, Samuel: «resuelve la estructura de URLs en español bajo /es/»,
// a raíz de la Auditoría SEO de Miguel (Google solo veía la versión en inglés:
// una sola URL por página y el idioma decidido por el navegador)] AHORA EL
// IDIOMA LO DICE LA URL, Y SOLO LA URL: /es/… es español, todo lo demás es
// inglés. Ni localStorage ni el idioma del navegador: así cada idioma tiene su
// URL indexable, el HTML prerenderizado ya llega en su idioma (sin parpadeo) y
// un enlace compartido abre en el idioma en que se compartió. El inglés sigue
// en la raíz, sin prefijo, como idioma por defecto.
export const PREFIJO_ES = '/es'

/** ¿Esta ruta (pathname) es de la web en español? */
export function esRutaES(ruta: string): boolean {
  return ruta === PREFIJO_ES || ruta.startsWith(`${PREFIJO_ES}/`)
}

/** La misma página en el otro idioma: '/tours' ↔ '/es/tours', '/' ↔ '/es/'. */
export function rutaEnIdioma(ruta: string, idioma: IdiomaUI): string {
  const base = esRutaES(ruta) ? ruta.slice(PREFIJO_ES.length) || '/' : ruta
  if (idioma === 'en') return base
  return base === '/' ? `${PREFIJO_ES}/` : `${PREFIJO_ES}${base}`
}

function inicial(): IdiomaUI {
  if (typeof window === 'undefined') return 'en'
  return esRutaES(window.location.pathname) ? 'es' : 'en'
}

actual = inicial()
if (typeof document !== 'undefined') document.documentElement.lang = actual

// Quien eligió español antes del 02/12 lo tenía guardado aquí. Ya no manda (la
// URL sí); se borra para que no quede un dato que nadie lee.
try {
  if (typeof window !== 'undefined') window.localStorage.removeItem(CLAVE)
} catch {
  /* Safari en privado: nada que borrar */
}

export function idiomaUI(): IdiomaUI {
  return actual
}

/** Solo para pintar en Node (scripts/prerender.mjs): fija el idioma de la
 *  ruta que se va a pintar, con su diccionario ya cargado. No toca
 *  `document` ni la URL, que allí no existen. */
export async function fijaIdiomaServidor(idioma: IdiomaUI): Promise<void> {
  if (idioma === 'es') await cargaES()
  actual = idioma
  pedido = idioma
}

/** Cambia el idioma de la web: lleva a la MISMA página en el otro idioma
 *  ('/tours/coral-quest' ↔ '/es/tours/coral-quest') y remonta la app (ver
 *  proveedor.tsx), sin recargar. `desdeHistorial`: el cambio lo ha hecho el
 *  botón «atrás» del navegador, la URL ya es la nueva. */
export function fijaIdiomaUI(idioma: IdiomaUI, desdeHistorial = false) {
  pedido = idioma
  if (idioma === actual) return
  // [2026-12-01] Español sin diccionario todavía: se pide y se cambia al
  // llegar. Si mientras tanto el visitante vuelve a inglés, gana lo último.
  if (idioma === 'es' && !ES) {
    void cargaES().then(() => {
      if (pedido === 'es') fijaIdiomaUI('es', desdeHistorial)
    })
    return
  }
  // La URL cambia JUSTO antes de avisar: el router que se monta después (con
  // su `basename`, ver main.tsx) la lee ya nueva. El router viejo no se entera
  // de un pushState, así que no llega a ver una URL que no es suya.
  if (!desdeHistorial && typeof window !== 'undefined' && window.history) {
    const { pathname, search, hash } = window.location
    window.history.pushState(null, '', rutaEnIdioma(pathname, idioma) + search + hash)
  }
  actual = idioma
  // `lang` no es cosmética: de ella dependen el corrector del navegador, los
  // lectores de pantalla (pronuncian «Saona» distinto en EN y ES) y el guionado
  // de los textos largos.
  document.documentElement.lang = idioma
  oyentes.forEach((f) => f())
}

export function escuchaIdioma(f: () => void) {
  oyentes.add(f)
  return () => oyentes.delete(f)
}

// SI PIDEN TRADUCIR AL ESPAÑOL, SE LO DAMOS NOSOTROS.
//
// [2026-09-24, Derick: «cuando intentan traducirlo al español es posible que
// la página también cambie a español, pero con mi traducción nativa»]
//
// Marcar el hero como `notranslate` evita que Google lo destroce, pero deja al
// visitante con el titular en inglés dentro de una página traducida a medias.
// Lo que de verdad quiere quien pulsa «Traducir» es leer en español — y el
// español bueno lo tenemos escrito a mano, no hay que pedírselo a una máquina.
//
// Chrome no avisa de que va a traducir, pero se delata: al hacerlo le pone a
// `<html>` la clase `translated-ltr` (o `translated-rtl`). Se vigila ese
// atributo y, en cuanto aparece, se cambia el sitio a NUESTRO español. Como
// entonces el contenido ya está en español y `lang` pasa a `es`, la traducción
// de Chrome se queda sin nada que hacer.
//
// No hay bucle: `fijaIdiomaUI` vuelve a disparar el observador, pero para
// entonces `actual` ya es 'es' y la condición no se cumple.
function vigilaAlTraductor() {
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return
  const html = document.documentElement
  const loEstanTraduciendo = () =>
    /\btranslated-(ltr|rtl)\b/.test(html.className || '') ||
    // El widget clásico de Google Translate no toca la clase: deja su cookie
    // con el par de idiomas («/en/es»).
    /(^|;)\s*googtrans=\/[a-z-]+\/es\b/i.test(document.cookie || '')

  const observador = new MutationObserver(() => {
    if (actual !== 'es' && loEstanTraduciendo()) fijaIdiomaUI('es')
  })
  observador.observe(html, { attributes: true, attributeFilter: ['class', 'lang'] })
  // Y una comprobación de entrada, por si llegan con la traducción ya puesta
  // (la cookie del widget sobrevive a la recarga).
  if (actual !== 'es' && loEstanTraduciendo()) fijaIdiomaUI('es')
}

// [2026-10-13] Encendido otra vez con la web en dos idiomas: si alguien pulsa
// «Traducir» en Chrome, se le sirve NUESTRO español (escrito a mano) en vez del
// automático.
vigilaAlTraductor()

// [2026-12-02] «Atrás» después de cambiar de idioma: la URL vuelve a la del
// otro idioma y la web la sigue.
if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    const delaUrl: IdiomaUI = esRutaES(window.location.pathname) ? 'es' : 'en'
    if (delaUrl !== actual) fijaIdiomaUI(delaUrl, true)
  })
}

/** Traduce un texto de la interfaz. Si no está en el diccionario devuelve el
 *  inglés tal cual — deliberadamente, ver la cabecera. */
export function t(texto: string): string {
  if (actual === 'en') return texto
  return ES?.[texto] ?? texto
}

/** Igual que `t()` pero rellenando huecos: `tp('{n} guests', { n: 4 })`.
 *  Existe porque hay copy con números dentro y partir la frase en trozos
 *  («guests» suelto) es la forma clásica de que una traducción quede
 *  imposible: en español el orden de las palabras no es el mismo. */
export function tp(plantilla: string, valores: Record<string, string | number>): string {
  return t(plantilla).replace(/\{(\w+)\}/g, (crudo, clave) =>
    clave in valores ? String(valores[clave]) : crudo,
  )
}

/** Un número con el separador de miles del idioma que se está leyendo.
 *
 *  No es cosmético: `1,782` en una página en español se lee como «uno coma
 *  setecientos ochenta y dos», que en un dato de confianza («1.782 reseñas»)
 *  es justo lo contrario de lo que se quiere transmitir. El sitio en español
 *  original usaba el punto (`1.782`, `91.607`) y el diccionario lo mantiene,
 *  así que aquí se usa `es-ES` y no `es-DO`, que formatea a la americana. */
export function numero(n: number, opciones?: Intl.NumberFormatOptions): string {
  // [2026-11-19] `useGrouping: 'always'` por defecto: `es-ES` solo separa los
  // miles desde 5 cifras (minimumGroupingDigits = 2), así que 5720 salía
  // «5720 reseñas» en la ficha y «5.720» en el resto. Quien pase su propio
  // `useGrouping` manda.
  return n.toLocaleString(actual === 'es' ? 'es-ES' : 'en-US', { useGrouping: 'always', ...opciones })
}

// ── Los datos (data/*.ts) ────────────────────────────────────────────────
// Dos tercios del texto del sitio no están en los componentes: están en los 17
// ficheros de `data/`, en objetos anidados que se consumen desde más de cien
// sitios (`{HOME.hero.titulo}`, `TOURS.map(...)`, spreads, `fusionarLista`…).
//
// Envolver cada consumo en `t()` significaría tocar esos cien sitios y, peor,
// olvidarse de alguno para siempre. En vez de eso el fichero de datos se
// exporta envuelto: se traduce SOLA la cadena que alguien pide, en el momento
// en que la pide.
//
// En inglés el envoltorio no existe (se devuelve el objeto original, coste
// cero); solo en español se interpone el Proxy. Y los objetos ya envueltos se
// guardan en un WeakMap para que dos accesos al mismo sitio devuelvan el mismo
// objeto: si no, `TOURS[0] !== TOURS[0]` y cualquier `useMemo` o `key` que
// dependa de esa identidad se recalcularía en cada render.
const ENVUELTOS = new WeakMap<object, object>()

/** Marca interna del Proxy: `objeto[CRUDO]` devuelve el objeto original. */
const CRUDO = Symbol('crudo')

// Claves cuyo valor NO es texto de pantalla aunque sea una cadena: slugs que
// van en la URL, rutas de imagen, nombres de icono, colores. Traducirlas
// rompería enlaces. El diccionario tampoco las contiene, así que esto es un
// cinturón sobre el tirante — pero un slug traducido es un 404, y eso merece
// las dos cosas.
const NO_ES_TEXTO = new Set([
  'id', 'slug', 'href', 'src', 'to', 'url', 'ruta', 'ancla', 'key', 'tipo',
  'icono', 'icon', 'color', 'video', 'poster', 'imagen', 'foto', 'clase',
  'className', 'variante', 'formato', 'moneda', 'rot', 'posicion', 'pos',
])

function envuelve<T extends object>(datos: T): T {
  const guardado = ENVUELTOS.get(datos)
  if (guardado) return guardado as T

  const proxy = new Proxy(datos, {
    get(objetivo, propiedad, receptor) {
      if (propiedad === CRUDO) return objetivo
      const valor = Reflect.get(objetivo, propiedad, receptor)
      if (typeof valor === 'string') {
        if (actual === 'en') return valor
        return typeof propiedad === 'string' && NO_ES_TEXTO.has(propiedad) ? valor : t(valor)
      }
      if (valor && typeof valor === 'object') return envuelve(valor)
      return valor
    },
  })
  ENVUELTOS.set(datos, proxy)
  return proxy as T
}

/** Envuelve un bloque de `data/*.ts` para que su texto salga traducido.
 *
 *  Uso: `export const HOME = traducible(HOME_EN)`, con el objeto original
 *  intacto justo encima. El fichero se sigue leyendo igual y `git diff` contra
 *  el tag `v3-pre-en` sigue siendo limpio, que era la condición del plan 01.
 *
 *  ⚠️ El envoltorio se pone SIEMPRE, también en inglés, y es la decisión de
 *  `t()` —dentro del `get`— la que devuelve una cosa u otra. Tentador era
 *  ahorrarse el Proxy cuando el idioma es inglés, pero esto corre al IMPORTAR
 *  el fichero de datos, una sola vez y antes de que nadie toque el selector:
 *  quien entrara en inglés se quedaría con los datos crudos para siempre y
 *  cambiar a español no haría nada. */
export function traducible<T>(datos: T): T {
  if (!datos || typeof datos !== 'object') return datos
  return envuelve(datos as object) as T
}

/** El objeto SIN traducir, tal como está escrito en `data/*.ts`.
 *
 *  ── CUÁNDO HACE FALTA ────────────────────────────────────────────────────
 *  Cuando el texto deja de ser texto y pasa a ser un DATO que viaja: el plato
 *  que elige cada pasajero se guarda en Odoo y se manda en el correo del
 *  menú, donde `mail_sender.py` lo empareja con su foto por el nombre. Si
 *  quien reserva está leyendo la web en español, `plato.nombre` vale
 *  «Marisco» y en Odoo quedaría escrito eso: la tripulación vería un plato
 *  distinto del catálogo y el correo saldría sin foto.
 *
 *  Regla: lo que se PINTA sale del objeto traducido; lo que se GUARDA o se
 *  ENVÍA sale de `crudo()`. Es la misma frontera que ya separa el slug del
 *  nombre del tour. */
export function crudo<T>(datos: T): T {
  if (!datos || typeof datos !== 'object') return datos
  const objetivo = (datos as Record<symbol, unknown>)[CRUDO]
  if (objetivo) return objetivo as T

  // No es un envoltorio, pero puede LLEVAR envoltorios dentro: la reserva que
  // se guarda en el navegador es un objeto plano armado a mano cuyo `ficha`
  // apunta a los menús del catálogo, que sí están envueltos. Sin esta rama,
  // `JSON.stringify` los recorrería como cualquier otro objeto y escribiría
  // los platos traducidos.
  //
  // Solo se clona si algo cambia: así, para la inmensa mayoría de las llamadas
  // —que no llevan nada envuelto— se devuelve el mismo objeto y no se rompe
  // ninguna comparación por identidad.
  if (Array.isArray(datos)) {
    const limpio = datos.map((v) => crudo(v))
    return (limpio.some((v, i) => v !== datos[i]) ? limpio : datos) as T
  }
  if (Object.getPrototypeOf(datos) !== Object.prototype) return datos
  let cambio = false
  const limpio: Record<string, unknown> = {}
  for (const [clave, valor] of Object.entries(datos)) {
    const v = crudo(valor)
    if (v !== valor) cambio = true
    limpio[clave] = v
  }
  return (cambio ? limpio : datos) as T
}
