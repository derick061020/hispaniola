# Diseño de Hispaniola Aquatic Adventures

## Fuentes permitidas

- Poppins — títulos, cuerpo y botones.
- Archivo Variable — piezas FOD.

## Paleta

Los valores completos están en `app/src/styles/tokens.css`.

- Coral de reserva: #EF5B44 (hover #D6432C), texto blanco
- Verde de WhatsApp: #25D366 (hover #1DA851), texto blanco
- Texto de los botones: #FFFFFF, Poppins semibold a text-sm (sm/md) o text-base (lg), como en producción

- papel: #ffffff
- papel-hueso: #f7f9fa
- fondo-ficha: #eef1f4
- alerta-ticket: #e6ebf0
- navy: #0b2545
- navy-sub: #42525f
- navy-soft: #5b6b78
- sobre-navy-suave: #93a7bb
- aqua: #0e8c9c
- aqua-dark: #0b6f7c
- aqua-tint: #eaf3f4
- aqua-claro: #a9e5ee
- coral: #ef5b44
- coral-dark: #d6432c
- coral-texto: #c53b25
- menta: #e7f5ef
- menta-texto: #0c7a5e
- linea: #dfe6ea
- linea-fuerte: #c3ced4
- grupo: #7c3aed
- grupo-fuerte: #6d28d9
- grupo-tenue: #f4efff
- grupo-texto: #5b21b6
- whatsapp: #25d366
- whatsapp-dark: #1da851
- fiesta-texto: #f3f6f8
- fiesta-texto-suave: #a9b4bf
- premium-fondo: #0f1216
- premium-superficie: #171b21
- premium-texto: #f4efe4
- premium-texto-suave: #a9a49a
- premium-oro: #c9a227
- premium-oro-oscuro: #8c6d16
- premium-oro-claro: #f0d98c
- premium-oro-texto: #856815
- sello-oro: #f2b104
- estrella: #fcd34d
- titulo-ola: #a9e5ee
- oceano-footer: #0a5e6b
- oceano-cocina: #04182c
- museo-superficie: #2aa9b8
- museo-somero: #0d7686
- museo-medio: #0b4a68
- museo-abismo: #050f1d
- museo-luz: #c9f4f7
- museo-texto: #f1f8f9
- fod-afro-tinta: #0a0a0a
- fod-afro-panel: #161513
- fod-afro-sol: #f8cf1a
- fod-afro-hueso: #ffffff
- fod-afro-humo: #b9b4a8
- fod-afro-linea: #2a2824
- fod-latin-tinta: #0a1a42
- fod-latin-panel: #132a63
- fod-latin-mango: #ffc72c
- fod-latin-rojo: #e4002b
- fod-latin-turquesa: #00c9b7
- fod-latin-naranja: #ff7a1a
- fod-latin-hueso: #fff8ee
- fod-latin-humo: #bfd0f0
- fod-latin-linea: #24438c

## Radios

El botón rectangular usa 10px y la variante pequeña es redonda.

## Lecciones

- ~~2026-12-02 (Samuel): conservar el coral original con texto blanco de 1.1875rem y peso 700; WhatsApp blanco sobre #128C7E.~~ Descartado el mismo día, ver la siguiente.
- 2026-12-02 (Samuel): los botones (coral #EF5B44 y WhatsApp #25D366, texto blanco) se quedan EXACTAMENTE como en producción: tamaño text-sm/text-base y peso semibold. No le gustó el texto de 19px en los botones. Tampoco se oscurece el coral (#C94B38 descartado) ni se pone tinta navy en WhatsApp para subir el contraste de Lighthouse: la accesibilidad se mejora por otros medios (ARIA, landmarks, encabezados, alt, foco), nunca cambiando el aspecto de los botones sin que él lo pida.
