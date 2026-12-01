import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiArrowRight, FiCheck, FiPlus, FiClock, FiExternalLink } from 'react-icons/fi';
import Footer from '../components/Footer';
import Seo from '../components/Seo';
import { isLocalImage, toWebp, ogImage, optimizada } from '../utils/images';
import { setPageStructuredData, clearPageStructuredData } from '../utils/structuredData';
import { destinoPath } from '../utils/destinoSeo';
import {
  guiaPath,
  guiaSeoTitle,
  guiaImagen,
  buildGuiaStructuredData,
  fechaLarga,
} from '../utils/guiaSeo';
import { truncar } from '../utils/itinerario';
import { SITE_URL } from '../config/site';

// Página de una guía (/guias/<slug>). El contenido sale de
// public/data/guias.json (ver DATOS-GUIAS.md para cómo agregar una).
// Cada guía apunta a un viaje (destinoSlug): la foto de portada y la
// tarjeta "El viaje" del costado salen de ese destino, así la guía lleva
// al lector hacia la página que vende.
const GuiaDetail = () => {
  const { slug } = useParams();
  const [guia, setGuia] = useState(null);
  const [destinos, setDestinos] = useState([]);
  const [otras, setOtras] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    let vivo = true;
    Promise.all([
      fetch('/data/guias.json').then((r) => r.json()),
      fetch('/data/destinations.json').then((r) => r.json()),
    ])
      .then(([gs, ds]) => {
        if (!vivo) return;
        const g = gs.find((x) => x.slug === slug);
        if (!g) throw new Error('Guía no encontrada');
        setGuia(g);
        setDestinos(ds);
        setOtras(gs.filter((x) => x.slug !== slug));
      })
      .catch((e) => vivo && setError(e.message));
    return () => {
      vivo = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!guia) return;
    setPageStructuredData(buildGuiaStructuredData(guia, destinos));
    return () => clearPageStructuredData();
  }, [guia, destinos]);

  if (error) {
    return (
      <div className="min-h-screen grid place-items-center bg-papel px-4 text-center">
        <div>
          <p className="text-tinta">{error}</p>
          <Link to="/guias" className="mt-4 inline-block text-naranja-texto underline">
            Ver todas las guías
          </Link>
        </div>
      </div>
    );
  }
  if (!guia) return <div className="min-h-screen bg-papel" />;

  const destino = destinos.find((d) => d.slug === guia.destinoSlug);
  const imagen = guiaImagen(guia, destinos);

  return (
    <div className="font-sans antialiased text-tinta bg-papel">
      <Seo
        title={guiaSeoTitle(guia)}
        description={truncar(guia.seoDescription || guia.bajada)}
        image={isLocalImage(imagen) ? `${SITE_URL}${imagen}` : ogImage(imagen)}
        path={guiaPath(guia)}
        type="article"
      />

      {/* PORTADA: foto del viaje relacionado, con el mismo degradé que las
          páginas de destino para que el Navbar blanco se lea bien. */}
      <header className="relative isolate overflow-hidden">
        <picture>
          {isLocalImage(imagen) && <source srcSet={toWebp(imagen)} type="image/webp" />}
          <img
            src={optimizada(imagen, 2000)}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
        </picture>
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(to top, rgba(0,0,0,0.90) 0%, rgba(0,0,0,0.75) 55%, rgba(0,0,0,0.35) 85%, rgba(0,0,0,0.2) 100%)',
          }}
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-tinta/85 to-transparent" />

        <div className="relative z-10 mx-auto flex min-h-[70vh] max-w-4xl flex-col justify-end px-4 sm:px-6 pb-12 pt-28">
          <nav aria-label="Migas de pan" className="text-xs text-white/75">
            <Link to="/" className="text-white/75 hover:text-white">Inicio</Link>
            <span className="mx-2">›</span>
            <Link to="/guias" className="text-white/75 hover:text-white">Guías</Link>
          </nav>
          {/* Tamaño por style: index.css tiene una regla global "h1 { font-size:
              3.2em }" fuera de las capas de Tailwind, que le gana a las clases
              text-*. clamp() achica el título en mobile (títulos largos). */}
          <h1
            className="mt-4 font-semibold leading-tight text-white"
            style={{ fontSize: 'clamp(1.9rem, 4.5vw, 3.1rem)' }}
          >
            {guia.titulo}
          </h1>
          <p className="mt-4 max-w-2xl text-base sm:text-lg leading-relaxed text-white/85">
            {guia.bajada}
          </p>
          <p className="mt-5 inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-white/70">
            <FiClock /> Actualizado en {fechaLarga(guia.actualizado)}
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <article className="lg:col-span-8 space-y-12">
            {guia.secciones.map((s, i) => (
              <section key={i}>
                <h2 className="text-2xl sm:text-3xl font-semibold text-tinta leading-snug">
                  {s.titulo}
                </h2>
                {s.parrafos?.map((p, j) => (
                  <p key={j} className="mt-4 text-[16px] leading-relaxed text-tinta/90">
                    {p}
                  </p>
                ))}
                {s.lista?.length > 0 && (
                  <ul className="mt-5 space-y-3">
                    {s.lista.map((item, j) => (
                      <li key={j} className="flex items-start gap-3 text-[16px] leading-relaxed text-tinta/90">
                        <FiCheck className="mt-1.5 shrink-0 text-naranja" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {guia.faq?.length > 0 && (
              <section>
                <h2 className="text-2xl sm:text-3xl font-semibold text-tinta">Preguntas frecuentes</h2>
                <div className="mt-6 divide-y divide-filete border-y border-filete">
                  {guia.faq.map((f, i) => (
                    <details key={i} className="group py-4">
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-medium text-tinta [&::-webkit-details-marker]:hidden">
                        {f.pregunta}
                        <FiPlus className="mt-1 shrink-0 text-naranja transition-transform group-open:rotate-45" />
                      </summary>
                      <p className="mt-3 text-[15px] leading-relaxed text-tinta/85">{f.respuesta}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {/* Fuentes oficiales: le dan credibilidad a la guía (para el
                lector y para Google) y permiten volver a chequear los datos
                cuando cambian. */}
            {guia.fuentes?.length > 0 && (
              <section className="rounded-sm border border-filete bg-white p-6">
                <h2 className="font-sans text-sm font-semibold uppercase tracking-[0.14em] text-muted">
                  Fuentes consultadas
                </h2>
                <ul className="mt-3 space-y-2">
                  {guia.fuentes.map((f, i) => (
                    <li key={i}>
                      <a
                        href={f.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm text-tinta underline decoration-filete underline-offset-4 hover:text-naranja-texto"
                      >
                        {f.nombre}
                        <FiExternalLink className="shrink-0" />
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs leading-relaxed text-muted">
                  Los requisitos de ingreso pueden cambiar. Verificamos esta
                  información en {fechaLarga(guia.actualizado)} y te la
                  confirmamos al momento de reservar.
                </p>
              </section>
            )}
          </article>

          {/* EL VIAJE RELACIONADO */}
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-28 space-y-6">
              {destino && (
                <div className="overflow-hidden rounded-sm border border-filete bg-white">
                  <img
                    src={optimizada(destino.imagen || destino.imagenBanner, 800)}
                    alt={destino.nombre}
                    className="aspect-[4/3] w-full object-cover"
                    loading="lazy"
                  />
                  <div className="p-6">
                    <p className="text-xs uppercase tracking-[0.16em] text-muted">El viaje</p>
                    <p className="mt-1 font-display text-xl leading-snug text-tinta">{destino.nombre}</p>
                    <p className="mt-2 text-sm text-muted">
                      {destino.duracion} · {destino.modalidad}
                    </p>
                    <p className="mt-3 font-display text-2xl text-tinta">
                      Desde USD {destino.precio?.toLocaleString('es-AR')}
                    </p>
                    <Link
                      to={destinoPath(destino)}
                      className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-tinta px-6 py-3 text-sm font-semibold text-white transition hover:bg-naranja hover:text-tinta"
                    >
                      Ver el itinerario
                      <FiArrowRight />
                    </Link>
                  </div>
                </div>
              )}

              {otras.length > 0 && (
                <div className="rounded-sm border border-filete bg-white p-6">
                  <p className="font-sans text-sm font-semibold uppercase tracking-[0.14em] text-muted">
                    Otras guías
                  </p>
                  <ul className="mt-3 space-y-3">
                    {otras.map((g) => (
                      <li key={g.slug}>
                        <Link to={guiaPath(g)} className="text-[15px] leading-snug text-tinta hover:text-naranja-texto">
                          {g.titulo}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default GuiaDetail;
