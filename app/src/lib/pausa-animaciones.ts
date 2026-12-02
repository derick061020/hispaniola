/** PAUSA LAS ANIMACIONES CSS DE LO QUE NO SE VE.
 *
 *  [2026-12-01, auditoría de rendimiento pedida por Samuel]
 *
 *  Medido en la home publicada, en móvil: 17 animaciones CSS en bucle infinito
 *  corriendo a la vez (ticker, los dos muros de reseñas, la cinta eco, el
 *  barco del «incluye», el pulso de contacto…) y Lighthouse contaba 53-61 s de
 *  trabajo del hilo principal, casi todo «Rendering» y «Style & Layout» — el JS
 *  propio eran 3,9 s. Una animación que nadie está mirando sigue costando cada
 *  fotograma.
 *
 *  Así que cada `<section>` y `<footer>` se vigila con un IntersectionObserver
 *  y, mientras está fuera de la pantalla, lleva `data-anim-pausa`: el CSS
 *  (componentes.css, «Animaciones fuera de vista») le pone
 *  `animation-play-state: paused` a ella y a todo lo de dentro. Al volver a
 *  asomar sigue donde iba, sin saltos ni reinicios.
 *
 *  Por qué genérico y no sección a sección: las animaciones las ha ido
 *  añadiendo cada encargo en su componente, y la siguiente que llegue también
 *  quedará cubierta sin que nadie se acuerde de esto. Solo toca animaciones
 *  CSS: GSAP y los vídeos tienen sus propios mecanismos (ScrollTrigger y
 *  lib/use-video-diferido.ts).
 *
 *  Margen de 200 px: las animaciones arrancan un poco antes de asomar, así que
 *  nunca se ve una «despertarse» en el borde. */
const MARGEN = '200px'
const ATRIBUTO = 'data-anim-pausa'

export function iniciaPausaAnimaciones() {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return

  const vistos = new Set<Element>()
  const observador = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) e.target.removeAttribute(ATRIBUTO)
        else e.target.setAttribute(ATRIBUTO, '')
      }
    },
    { rootMargin: MARGEN },
  )

  const recorre = () => {
    // Lo que ya no está en la página se suelta (si no, el observador lo
    // retendría en memoria tras cada cambio de ruta).
    vistos.forEach((el) => {
      if (el.isConnected) return
      observador.unobserve(el)
      vistos.delete(el)
    })
    document.querySelectorAll('section, footer').forEach((el) => {
      if (vistos.has(el)) return
      vistos.add(el)
      observador.observe(el)
    })
  }

  // Las páginas se montan y desmontan con el router (y con el cambio de
  // idioma, que remonta todo): se vuelve a recorrer cuando cambia el DOM, como
  // mucho una vez por fotograma.
  let pendiente = false
  new MutationObserver(() => {
    if (pendiente) return
    pendiente = true
    requestAnimationFrame(() => {
      pendiente = false
      recorre()
    })
  }).observe(document.body, { childList: true, subtree: true })

  recorre()
}
