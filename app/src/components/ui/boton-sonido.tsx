import { useCallback, useEffect, useState, type RefObject } from 'react'
import { Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { t } from '@/lib/i18n'

// Botón de sonido para los vídeos que se auto-reproducen en silencio
// (2026-07-22, pedido de Samuel: primero «botón de mutear/desmutear y botón
// para verlo en pantalla completa», y en la misma sesión «a los vídeos de
// testimonios les hace falta, pero solo el de mutear» y «quítale el botón de
// pantalla completa al vídeo»). Se quedó solo el sonido, así que el
// componente se llama por lo que hace: no hay nada de pantalla completa
// dormido esperando a que alguien lo despierte.
//
// NO se usan los `controls` nativos: traen su propia barra, distinta en cada
// navegador, que pelea de frente con Charter Premium — y meterían
// play/pausa/línea de tiempo en vídeos que son ambiente en bucle, donde eso
// no significa nada. Lo único que el usuario puede querer aquí es oírlos.
//
// El componente NO se posiciona a sí mismo: recibe `className` y lo coloca
// quien lo usa. Cada vídeo tiene su esquina libre distinta (el testimonio
// tiene el chip arriba a la izquierda y el texto abajo; el de Experiencia las
// tiene todas libres), y un componente que eligiera su propia esquina
// obligaría a pelearse con él en cada sitio.


type Props = {
  videoRef: RefObject<HTMLVideoElement | null>
  className?: string
  // [2026-12-21, Sr. Fernando en MARKETING WEB, con la captura del Agents Hub:
  // «a ese»] Variante PASTILLA para el vídeo de la home bajo el cintillo
  // Eco-friendly. En silencio es la pastilla coral «Watch with sound» con su
  // play; al pulsarla suena y arranca desde el principio, y la pastilla se
  // convierte en dos mandos claros sobre vidrio oscuro: pausa/reanudar y
  // «Mute». Sin la prop, el circulito de siempre (testimonios en reviews.tsx).
  conEtiqueta?: boolean
}

export function BotonSonido({ videoRef, className = '', conEtiqueta = false }: Props) {
  // Arranca en `true` porque estos vídeos nacen `muted` (es lo único que
  // permite el autoplay), pero no se da por sentado: el efecto de abajo lo
  // sincroniza contra el elemento real en cuanto monta.
  const [silenciado, setSilenciado] = useState(true)
  const [pausado, setPausado] = useState(false)

  // El estado se LEE del elemento, nunca se asume: `muted` puede cambiar por
  // fuera (otro control, el propio navegador), y un botón que dijera lo
  // contrario de lo que suena sería peor que no tener botón. Lo mismo con la
  // pausa (la variante pastilla la enseña).
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const sincronizar = () => {
      setSilenciado(video.muted)
      setPausado(video.paused)
    }
    sincronizar()
    const eventos = ['volumechange', 'play', 'pause'] as const
    eventos.forEach((e) => video.addEventListener(e, sincronizar))
    return () => eventos.forEach((e) => video.removeEventListener(e, sincronizar))
  }, [videoRef])

  const alternar = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    // Solo se toca el elemento; el listener de `volumechange` actualiza el
    // estado. Una sola fuente de verdad.
    video.muted = !video.muted
    // Quitar el silencio no sirve de nada si el vídeo está parado — algunos
    // navegadores lo pausan al salir de vista y no lo reanudan solos.
    if (!video.muted && video.paused) void video.play().catch(() => {})
  }, [videoRef])

  // «Watch with sound» = verlo de verdad: con sonido y DESDE EL PRINCIPIO. Es
  // un vídeo de marketing de 2 min con voz; activarle el audio a mitad de
  // frase (lo que llevara del bucle mudo) es empezar la película por la mitad.
  const verConSonido = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    video.currentTime = 0
    video.muted = false
    void video.play().catch(() => {})
  }, [videoRef])

  const alternarPausa = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) void video.play().catch(() => {})
    else video.pause()
  }, [videoRef])

  if (conEtiqueta) {
    if (silenciado) {
      return (
        <button
          type="button"
          onClick={verConSonido}
          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-coral px-3 py-1.5 text-xs font-semibold sm:gap-2 sm:px-4 sm:py-2 sm:text-sm text-white shadow-lg transition-colors hover:bg-coral-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${className}`}
        >
          <Play className="size-3.5 fill-current" aria-hidden="true" />
          {t('Watch with sound')}
        </button>
      )
    }
    return (
      <div className={`inline-flex items-center gap-1.5 ${className}`}>
        <button
          type="button"
          onClick={alternarPausa}
          className="inline-flex size-8 items-center justify-center rounded-full bg-navy/60 sm:size-9 text-white ring-1 ring-white/40 backdrop-blur-sm transition-colors hover:bg-navy/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          aria-label={pausado ? t('Play video') : t('Pause video')}
        >
          {pausado ? (
            <Play className="size-3.5 fill-current" aria-hidden="true" />
          ) : (
            <Pause className="size-3.5 fill-current" aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          onClick={alternar}
          className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full bg-navy/60 px-3 text-xs font-semibold sm:h-9 sm:px-3.5 sm:text-sm text-white ring-1 ring-white/40 backdrop-blur-sm transition-colors hover:bg-navy/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          aria-label={t('Mute video')}
        >
          <VolumeX className="size-4" aria-hidden="true" />
          {t('Mute')}
        </button>
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={alternar}
      className={`inline-flex size-9 items-center justify-center rounded-full bg-navy/50 text-white ring-1 ring-white/40 backdrop-blur-sm transition-colors hover:bg-navy/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${className}`}
      aria-label={silenciado ? t('Turn on sound') : t('Mute video')}
    >
      {silenciado ? (
        <VolumeX className="size-4" aria-hidden="true" />
      ) : (
        <Volume2 className="size-4" aria-hidden="true" />
      )}
    </button>
  )
}
