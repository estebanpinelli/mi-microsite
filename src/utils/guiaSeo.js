// SEO de las guías (/guias/<slug>): URL, título y datos estructurados.
// Igual que destinoSeo.js, lo usan la página (GuiaDetail.jsx) y el
// pre-render del build (scripts/prerender.mjs).

import { SITE_URL } from "../config/site.js";
import { ogImage } from "./images.js";
import { destinoPath } from "./destinoSeo.js";

export const guiaPath = (g) => `/guias/${g.slug}`;
export const guiaSeoTitle = (g) => g.seoTitle || `${g.titulo} | Exóticos`;

// La foto de la guía es la del viaje relacionado (no hay que cargar otra).
export const guiaImagen = (g, destinos = []) => {
  const d = destinos.find((x) => x.slug === g.destinoSlug);
  return g.imagen || d?.imagenBanner || "/desierto.jpg";
};

const absoluta = (src) =>
  typeof src === "string" && src.startsWith("/") ? `${SITE_URL}${src}` : src;

// Texto plano de la guía, para el schema (y para contar palabras).
export const guiaTexto = (g) =>
  (g.secciones || [])
    .flatMap((s) => [s.titulo, ...(s.parrafos || []), ...(s.lista || [])])
    .join(" ");

export function buildGuiaStructuredData(g, destinos = []) {
  const url = `${SITE_URL}${guiaPath(g)}`;
  const destino = destinos.find((x) => x.slug === g.destinoSlug);
  const grafo = [
    {
      "@type": "Article",
      "@id": `${url}#articulo`,
      headline: g.titulo,
      description: g.seoDescription || g.bajada,
      image: absoluta(ogImage(guiaImagen(g, destinos))),
      datePublished: g.publicado || g.actualizado,
      dateModified: g.actualizado,
      inLanguage: "es-AR",
      mainEntityOfPage: url,
      author: { "@id": `${SITE_URL}/#agencia` },
      publisher: { "@id": `${SITE_URL}/#agencia` },
      wordCount: guiaTexto(g).split(/\s+/).length,
      ...(destino && {
        about: { "@type": "TouristTrip", name: destino.nombre, url: `${SITE_URL}${destinoPath(destino)}` },
      }),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Guías", item: `${SITE_URL}/guias` },
        { "@type": "ListItem", position: 3, name: g.titulo, item: url },
      ],
    },
  ];
  if (g.faq?.length) {
    grafo.push({
      "@type": "FAQPage",
      mainEntity: g.faq.map((f) => ({
        "@type": "Question",
        name: f.pregunta,
        acceptedAnswer: { "@type": "Answer", text: f.respuesta },
      })),
    });
  }
  return { "@context": "https://schema.org", "@graph": grafo };
}

// "2026-12-01" -> "diciembre de 2026"
export const fechaLarga = (iso) => {
  if (!iso) return "";
  const [a, m] = iso.split("-").map(Number);
  const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  return `${meses[m - 1]} de ${a}`;
};
