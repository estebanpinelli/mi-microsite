# Cómo agregar o editar una guía

Las guías salen de `public/data/guias.json`. Cada guía es un bloque `{ ... }`:

| Campo | Para qué sirve |
|---|---|
| `slug` | La URL: `www.exoticoslt.com/guias/<slug>`. Minúsculas, sin tildes, con guiones. No cambiarlo una vez publicada. |
| `titulo` | El título grande de la guía. Conviene que sea la pregunta que la gente busca en Google. |
| `seoTitle` | Título para Google (ideal ≤ 60 caracteres). |
| `seoDescription` | Texto debajo del título en Google y en WhatsApp (ideal ≤ 155 caracteres). |
| `bajada` | Dos o tres líneas debajo del título. |
| `actualizado` | Fecha de la última revisión, formato `AAAA-MM-DD`. **Actualizala cada vez que revises los datos**: Google valora que la información esté al día y se muestra en la página. |
| `destinoSlug` | El `slug` del viaje de `destinations.json` al que lleva la guía. La foto de portada y la tarjeta "El viaje" salen de ahí, y el viaje muestra la guía en "Antes de viajar". |
| `secciones` | Lista de `{ "titulo": "...", "parrafos": ["...", "..."], "lista": ["...", "..."] }`. `parrafos` y `lista` son opcionales. |
| `faq` | Preguntas frecuentes `{ "pregunta": "...", "respuesta": "..." }`. Salen también como datos estructurados para Google. |
| `fuentes` | Links oficiales consultados `{ "nombre": "...", "url": "..." }`. |

## Qué guía escribir

Las que mejor funcionan responden una pregunta concreta que se hace alguien
desde Argentina y que las agencias grandes no responden bien: requisitos,
vacunas, cuánto cuesta, cuántos días hacen falta, la mejor época.

Los requisitos de visas y vacunas cambian: revisá las fuentes al menos una vez
por año (o cuando haya una noticia) y actualizá la fecha `actualizado`.

`npm run build` regenera el sitemap y la página HTML de cada guía.
