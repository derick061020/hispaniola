import { MapaMuseo } from '@/components/ui/mapa-museo'
import { t } from '@/lib/i18n'

// [2026-12-08, Sr. Fernando, Gerencia: «el mapa podría ir debajo de esta sección y encima de
// What you get»] El mapa completo del museo, integrado en la página.
export function MapaMuseoSeccion() {
  return (
    <section id="museum-map" className="museo-seccion">
      <p className="museo-eyebrow text-center" data-museo-revelar>
        {t('Museum map')}
      </p>
      <h2 className="museo-h2 mt-3 text-center" data-museo-revelar>
        {t('Find your way around the museum')}
      </h2>
      <div className="mt-10" data-museo-revelar>
        <MapaMuseo />
      </div>
    </section>
  )
}
