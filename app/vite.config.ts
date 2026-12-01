import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

// [2026-12-01, auditoría de rendimiento pedida por Samuel] PRECARGA DE POPPINS.
// Las fuentes llegan desde el CSS de @fontsource con nombre con hash, así que
// no se pueden escribir a mano en index.html. Este plugin busca en el build los
// woff2 LATINOS de los pesos que pinta el hero (400 cuerpo, 500 botones, 600
// titulares) y los anuncia en el <head>: el navegador los baja en paralelo con
// el JS y, cuando React pinta, Poppins ya está — sin el salto de letra que daba
// CLS 0,176 en móvil. Solo latin: las otras escrituras (devanagari, latin-ext)
// se siguen bajando solo si una página las usa, por su unicode-range.
function precargaPoppins(): Plugin {
  return {
    name: 'hispaniola:precarga-poppins',
    apply: 'build',
    transformIndexHtml(_html, ctx) {
      if (!ctx.bundle) return
      return Object.keys(ctx.bundle)
        .filter((nombre) => /poppins-latin-(400|500|600)-normal-[\w-]+\.woff2$/.test(nombre))
        .map((nombre) => ({
          tag: 'link',
          attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${nombre}`, crossorigin: '' },
          injectTo: 'head' as const,
        }))
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), precargaPoppins()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        // [2026-12-01] Las librerías grandes, cada una en su trozo. No bajan
        // menos bytes en la primera visita, pero su hash no cambia cuando
        // cambia nuestro código: tras cada despliegue el visitante que vuelve
        // solo descarga lo nuestro, no otra vez React ni GSAP.
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom)[\\/]/ },
            { name: 'gsap', test: /node_modules[\\/]gsap[\\/]/ },
          ],
        },
      },
    },
  },
})
