import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react'
import * as CompactButton from '@/components/alignui/compact-button'
import * as Modal from '@/components/alignui/modal'
import { useExpansionFlip, type RectOrigen } from '@/lib/use-expansion-flip'
import { t } from '@/lib/i18n'
import { seoFoto, tituloVideo } from '@/data/fotos-seo'

// Lightbox de la galería de la ficha (wireframe A1: "Ver 33 fotos →").
//
// Etapa A (PLAN-ALIGNUI.md): el andamiaje del overlay pasa a Modal del sistema
// (Radix Dialog) — scroll-lock, focus-trap con retorno al disparador, Escape y
// portal salen del primitive, no de efectos a mano (los 4 arreglos de UX que
// antes heredábamos de MenuMovil viven ahora en Radix). Lo que sigue siendo
// nuestro: el CONTENIDO de galería — contador, flechas con wraparound, ← →
// como navegación primaria de teclado — y la piel fullscreen sobre navy/95,
// que se monta con overrides de className sobre el vendor (patrón del cerebro:
// «override sin tocar el vendor»).

export function GaleriaLightbox({
  fotos,
  indiceInicial,
  etiqueta,
  onCerrar,
  origen = null,
  video = null,
  alts,
}: {
  fotos: string[]
  indiceInicial: number
  /** describe el conjunto para lectores de pantalla (el nombre del tour) */
  etiqueta: string
  onCerrar: () => void
  /** [v2 2026-07-28] Rectángulo de la celda que se pulsó, para que la foto
   *  parezca DESPEGAR de ahí en vez de aparecer en el centro. `null` (o si el
   *  usuario tiene reduced-motion) = fundido normal. Ver lib/use-expansion-flip.ts. */
  origen?: RectOrigen | null
  /** [2026-08-21, pedido de Samuel] EL VIDEO DEL PRODUCTO, DENTRO DE LA
   *  GALERIA. Antes vivía solo en la columna vertical de al lado del mosaico y
   *  en su propio reproductor: quien abría el visor no lo encontraba. Ahora es
   *  la DIAPOSITIVA 0 y se pasa como una foto más, con sus flechas, su
   *  miniatura y su contador. `null` = galería solo de fotos, como siempre. */
  video?: { src: string; poster: string } | null
  /** [2026-10-17, QA de /food-and-bar] Alt descriptivo de cada foto, en el
   *  mismo orden que `fotos`. Sin él, se compone «etiqueta, foto N de M». */
  alts?: string[]
}) {
  const [indice, setIndice] = useState(indiceInicial)
  // Con video, la diapositiva 0 es el video y la foto `i` cae en `i + 1`. Ese
  // desplazamiento lo aplica QUIEN ABRE (galeria-mosaico), no este componente:
  // aquí `indice` ya es un índice del conjunto completo.
  const hayVideo = video !== null
  const desfase = hayVideo ? 1 : 0
  const n = fotos.length + desfase
  const refExpansion = useExpansionFlip(origen)
  const tiraRef = useRef<HTMLDivElement>(null)

  const ir = useCallback((i: number) => setIndice(((i % n) + n) % n), [n])

  // Devolver el foco al disparador al cerrar. Radix lo haría con su propio
  // Trigger, pero aquí el Root entero se desmonta por render condicional del
  // padre (y el deep-link dev abre sin disparador): medido, el foco caía a
  // BODY. Este cleanup corre DESPUÉS del de Radix (React limpia hijos antes
  // que padres), así que la última palabra es nuestra.
  useEffect(() => {
    const disparador = document.activeElement as HTMLElement | null
    return () => disparador?.focus()
  }, [])

  // [v2 2026-07-28, pedido de Samuel] La miniatura activa se mantiene SIEMPRE
  // centrada: la tira se desplaza sola al cambiar de foto.
  //
  // Se calcula el scroll a mano en vez de usar `scrollIntoView({inline:
  // 'center'})` porque ese método hace scroll de TODOS los ancestros
  // scrolleables, y esta tira vive dentro de un diálogo a pantalla completa —
  // acabaría moviendo también la página de detrás. Ajustando `scrollLeft` del
  // propio contenedor, el desplazamiento se queda donde tiene que quedarse.
  useEffect(() => {
    const suave = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const centrar = (behavior: ScrollBehavior) => {
      const tira = tiraRef.current
      if (!tira) return
      const activa = tira.children[indice] as HTMLElement | undefined
      if (!activa) return
      tira.scrollTo({
        left: activa.offsetLeft - tira.clientWidth / 2 + activa.offsetWidth / 2,
        behavior,
      })
    }
    // En el MONTAJE la tira todavía no está asentada (las miniaturas cargan
    // en diferido y el FLIP de la foto grande está corriendo), así que la
    // primera medida sale corta — medido: la foto 1 quedaba 40px descentrada.
    // Por eso se repite en el frame siguiente, ya con el layout hecho. El
    // primer centrado va sin animación: al abrir no hay nada que «seguir».
    centrar(suave ? 'smooth' : 'auto')
    const id = requestAnimationFrame(() => centrar('auto'))
    return () => cancelAnimationFrame(id)
  }, [indice])

  // ← → pasan foto. Escape NO va aquí: lo maneja Radix (onOpenChange).
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft') ir(indice - 1)
      if (e.key === 'ArrowRight') ir(indice + 1)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [indice, ir])

  return (
    <Modal.Root open onOpenChange={(abierto) => (abierto ? undefined : onCerrar())}>
      <Modal.Content
        showClose={false}
        // [v2 2026-07-28, pedido de Samuel] El overlay pasa de casi opaco y
        // sin blur (navy/95) a MÁS TRANSPARENTE Y CON DESENFOQUE. Deroga el
        // criterio anterior («la foto ES el foco, el fondo estorba»): con la
        // expansión FLIP el fondo ya no compite, porque se ve de dónde salió la
        // foto, y dejar entrever la página detrás mantiene el sitio de contexto.
        // `backdrop-blur-md` de Tailwind, NO CSS a mano: la cadena de build
        // auto-prefija sola y escribir `-webkit-backdrop-filter` a mano fue
        // justo el bug de producción del commit 29cebf4.
        overlayClassName="bg-black/55 p-0 backdrop-blur-md"
        // De card centrada de 400px a lienzo fullscreen: la pila de conflictos
        // la resuelve tailwind-merge (cnExt del vendor).
        className="flex h-dvh w-screen max-w-none flex-col rounded-none bg-transparent shadow-none focus:outline-none"
        aria-describedby={undefined}
        // Click en el FONDO cierra; los controles y la foto paran la
        // propagación para que pasar fotos no cierre por accidente.
        onClick={onCerrar}
      >
        <Modal.Title className="sr-only">{t('Gallery of')}{' '}{etiqueta}</Modal.Title>

        <div className="flex items-center justify-between px-5 py-4 text-white">
          <span className="text-sm text-white/70">
            {indice + 1} / {n}
          </span>
          <Modal.Close asChild>
            <CompactButton.Root
              variant="ghost"
              size="large"
              aria-label={t('Close gallery')}
              className="text-white hover:bg-white/10 hover:text-white"
            >
              <CompactButton.Icon as={X} />
            </CompactButton.Root>
          </Modal.Close>
        </div>

        <div className="flex min-h-0 flex-1 items-center justify-center gap-2 overflow-hidden px-2 pb-6 sm:px-5">
          {n > 1 ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                ir(indice - 1)
              }}
              aria-label={t('Previous photo')}
              className="grid size-10 shrink-0 place-items-center rounded-chip bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <ChevronLeft className="size-5" />
            </button>
          ) : null}

          {/* ⚠️ La foto va dentro de un contenedor `min-w-0 flex-1`, no suelta en
              la fila: como flex item, su `max-w-full` se resuelve contra la fila
              ENTERA, así que se llevaba los 1400px y empujaba las flechas fuera
              del viewport (medido: left −28 y 1428 a 1440 de ancho) — `shrink-0`
              en las flechas no protege de eso, porque el que no encoge es quien
              crece. Con `min-w-0 flex-1` la foto solo puede ocupar lo que sobra. */}
          <div className="flex h-full min-w-0 flex-1 items-center justify-center">
            {/* `ref` + `origen` = expansión FLIP desde la celda pulsada. La
                transformada se aplica a la PROPIA imagen y no al contenedor
                flex: el contenedor decide el sitio disponible y transformarlo
                falsearía el cálculo de `max-w-full`. */}
            {hayVideo && indice === 0 ? (
              // `controls` y sin `autoPlay`: se abre parado, en su póster, y
              // arranca cuando alguien lo pide. Autoreproducir con sonido lo
              // bloquean los navegadores, y hacerlo mudo sería enseñar un
              // video sin lo que cuenta.
              <video
                src={video.src}
                poster={video.poster}
                controls
                controlsList="nodownload"
                playsInline
                preload="none"
                aria-label={tituloVideo(video.src, `${etiqueta}, video`)}
                title={tituloVideo(video.src, etiqueta)}
                onClick={(e) => e.stopPropagation()}
                className="max-h-full max-w-full rounded-card object-contain"
              />
            ) : (
              // [2026-11-27, Guía SEO de fotografías] alt y title del registro
              // (data/fotos-seo.ts) y, si la foto tiene caption, se ENSEÑA debajo:
              // la guía pide la descripción «visible cuando aporte valor».
              // `alts` (el que pasa quien abre) sigue mandando sobre el registro.
              <figure className="flex max-h-full min-h-0 max-w-full flex-col items-center gap-2">
                <img
                  ref={refExpansion}
                  src={`/fotos/${fotos[indice - desfase]}.webp`}
                  alt={
                    alts?.[indice - desfase] ??
                    seoFoto(fotos[indice - desfase])?.alt ??
                    `${etiqueta}, ${t('photo')} ${indice + 1 - desfase} ${t('of')} ${fotos.length}`
                  }
                  title={seoFoto(fotos[indice - desfase])?.title}
                  onClick={(e) => e.stopPropagation()}
                  className="min-h-0 max-w-full flex-1 rounded-card object-contain"
                />
                {seoFoto(fotos[indice - desfase])?.caption ? (
                  <figcaption
                    onClick={(e) => e.stopPropagation()}
                    className="max-w-2xl px-2 text-center text-sm text-white/80"
                  >
                    {seoFoto(fotos[indice - desfase])?.caption}
                  </figcaption>
                ) : null}
              </figure>
            )}
          </div>

          {n > 1 ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                ir(indice + 1)
              }}
              aria-label={t('Next photo')}
              className="grid size-10 shrink-0 place-items-center rounded-chip bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <ChevronRight className="size-5" />
            </button>
          ) : null}
        </div>

        {/* [v2 2026-07-28] TIRA DE MINIATURAS (pedido de Samuel). Las flechas
            sirven para avanzar de una en una, pero no dicen QUÉ hay ni dejan
            saltar: con 9 platos, llegar al último son 8 clics a ciegas.
            La activa se marca con anillo blanco y opacidad plena; el resto
            quedan atenuadas para que la actual se distinga de un vistazo.
            `scroll-sutil` reutiliza el scrollbar fino del widget — la tira
            desborda en cuanto hay muchas fotos y la barra por defecto sobre
            fondo oscuro canta demasiado. */}
        {n > 1 ? (
          <div
            ref={tiraRef}
            // `px-[50%]`: sin ese relleno, la PRIMERA y la ÚLTIMA miniatura no
            // pueden llegar al centro — el scroll se topa con el extremo antes.
            // Con medio ancho de contenedor a cada lado, cualquiera de las N
            // puede quedar centrada.
            // Sin `justify-center` ni en sm: centrar por flex pelea con el
            // scroll programado cuando el contenido cabe entero.
            className="scroll-sutil flex shrink-0 gap-2 overflow-x-auto px-[50%] py-1 pb-5"
            onClick={(e) => e.stopPropagation()}
          >
            {(hayVideo ? [null, ...fotos] : fotos).map((f, i) => (
              <button
                key={f ?? 'video'}
                type="button"
                onClick={() => ir(i)}
                // [2026-10-17] Estaban escritos en español fijo y salían así en la web en
                // inglés; ahora pasan por el diccionario.
                aria-label={f === null ? t('Watch the video') : `${t('See photo')} ${i + 1 - desfase} ${t('of')} ${fotos.length}`}
                aria-current={i === indice}
                // BORDE, no `ring`. Un ring de Tailwind se pinta POR FUERA de
                // la caja, y esta tira es un contenedor con `overflow-x-auto`
                // que lo recortaba por arriba y por abajo — se veía el marco
                // de la miniatura activa cortado. Un `border` vive DENTRO
                // (box-sizing: border-box), así que no hay nada que recortar.
                // Va en las dos: transparente en las inactivas, para que al
                // cambiar de foto la miniatura no cambie de tamaño.
                className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                  i === indice
                    ? 'border-white opacity-100'
                    : 'border-transparent opacity-45 hover:opacity-80'
                }`}
              >
                {f === null && video ? (
                  // La miniatura del video lleva su triángulo: en una tira de
                  // 20 recuadros iguales, sin él nadie sabe cuál es el video.
                  <span className="relative block size-full">
                    <img
                      src={video.poster}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      className="size-full object-cover"
                    />
                    <span className="absolute inset-0 grid place-items-center bg-navy/40">
                      <Play className="size-5 fill-current text-white" />
                    </span>
                  </span>
                ) : (
                  <img
                    src={`/fotos/${f}.webp`}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className="size-full object-cover"
                  />
                )}
              </button>
            ))}
          </div>
        ) : null}
      </Modal.Content>
    </Modal.Root>
  )
}
