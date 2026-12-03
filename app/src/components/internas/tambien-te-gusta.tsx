import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Etiqueta } from '@/components/ui/etiqueta'
import { FotosFundido } from '@/components/ui/fotos-fundido'
import { useDevFlag } from '@/dev/use-dev-flag'
import { TOURS, bookingCta, formatoDinero } from '@/data/home'
import { FICHAS } from '@/data/tours'
import { t } from '@/lib/i18n'
import { precioDesde } from '@/lib/tarifas'

// «También te puede gustar» (PLAN-INTERNAS-V2.md §C4, pedido de Samuel: no
// quería que compartiera columna con la FAQ, y las cards de antes «parecen
// feas y simples» — pedía boxes que abarquen todo el ancho, prácticamente
// solo imágenes pasando con fade de fondo y el texto encima). Sale de
// FaqTour y se vuelve su propia sección a ancho completo, entre el área gris
// de la ficha y el footer.
//
// Cada box es un <FotosFundido> (las fotos REALES de ESE tour — misma fuente
// que su propio hero: [tour.foto, ...ficha.galeriaCompleta]) con gradiente
// inferior y el nombre/meta encima — el texto es rótulo, no párrafo. Son los
// PRIMEROS enlaces internos reales del sitio (<Link> a otra ficha): hasta
// aquí todo lo que no era la home iba por EnlacePrototipo. Es también la
// prueba viva de ScrollAlNavegar — sin él, ir de una ficha a otra aterrizaría
// a media página.
// [2026-12-03, Melvin] Los tours que se venden POR BARCO (Private Charter,
// Saona) no llevan «/person»: la card del charter en Caribbean Escape y Coral
// Quest decía «from US$ 75 /person» y el charter se cobra por barco. Para ellos
// sale «Desde» + el precio más bajo de sus barcos, igual que la barra móvil.
function precioCard(
  precioLight: number | null,
  subVariantes: { tabla: Parameters<typeof precioDesde>[0] }[] | undefined,
): string | null {
  if (subVariantes && subVariantes.length > 0) {
    const desde = subVariantes
      .map((s) => (s.tabla.length > 0 ? precioDesde(s.tabla) : null))
      .filter((p): p is number => p !== null)
    return desde.length > 0 ? `${t('From')} ${formatoDinero(Math.min(...desde))}` : null
  }
  return precioLight !== null ? `${t('From')} ${formatoDinero(precioLight)} ${t('/person')}` : null
}

export function TambienTeGusta({ slugs }: { slugs: string[] }) {
  const relacionados = slugs
    .map((slug) => ({ tour: TOURS.find((candidato) => candidato.slug === slug)!, ficha: FICHAS[slug] }))
    .filter((r) => r.tour && r.ficha)

  // [dev-mode] ?dev-tambien=pausado congela el fundido de cada box en su 1ª
  // foto — es el frame que viaja a Figma. Ver src/dev/dev-registry.ts
  const [pausado, setPausado] = useState(false)
  useDevFlag('dev-tambien', (v) => {
    if (v === 'pausado') setPausado(true)
  })

  if (relacionados.length === 0) return null

  return (
    <section className="mx-auto max-w-contenido px-5 py-seccion-sm sm:px-10 sm:py-seccion">
      <Etiqueta>{t('You might also like')}</Etiqueta>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {relacionados.map(({ tour: candidato, ficha: f }) => (
          <Link
            key={candidato.slug}
            to={`/tours/${candidato.slug}`}
            className="group relative flex h-tambien-alto items-end overflow-hidden rounded-card-grande"
          >
            <div className="absolute inset-0 transition-transform duration-300 group-hover:scale-105">
              <FotosFundido
                fotos={[candidato.foto, ...f.galeriaCompleta]}
                etiqueta={candidato.nombre}
                activa={!pausado} // [dev-mode]
                className="absolute inset-0 size-full"
              />
            </div>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/25 to-transparent" />
            <div className="relative z-10 p-5 text-white sm:p-6">
              <p className="font-display text-lg font-semibold sm:text-xl">{candidato.nombre}</p>
              <p className="mt-1 text-sm text-white/85">
                {f.audiencia} ·{' '}
                {precioCard(candidato.precioLight, f.subVariantes) ?? bookingCta[candidato.booking]}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
