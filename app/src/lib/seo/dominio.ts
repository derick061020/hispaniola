// [2026-12-02, Auditoría SEO de Miguel (29/11)] EL DOMINIO DE LAS URL QUE SE
// DECLARAN A LOS BUSCADORES (canonical, og:url, og:image, JSON-LD).
//
// Antes salían de `window.location.origin`: en local o en QA el canonical
// apuntaba a 127.0.0.1 o a hispaniola.botizate.com, y en el HTML prerenderizado
// (scripts/prerender.mjs, que pinta las páginas en Node) ni siquiera existe
// `window`. El canonical tiene que nombrar SIEMPRE la URL definitiva: desde QA
// eso es lo correcto (QA va cerrada a buscadores) y en producción coincide.
export const DOMINIO = 'https://hispaniolaaquaticadventures.com'
