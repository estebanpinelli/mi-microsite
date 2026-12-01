import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import Footer from '../components/Footer';
import Seo from '../components/Seo';
import { PAGINAS } from '../config/paginas';
import { SITE_URL } from '../config/site';
import { isLocalImage, toWebp, optimizada } from '../utils/images';
import { guiaPath, guiaImagen, fechaLarga } from '../utils/guiaSeo';

// Índice de guías (/guias). Lista lo que hay en public/data/guias.json.
const Guias = () => {
  const [guias, setGuias] = useState([]);
  const [destinos, setDestinos] = useState([]);

  useEffect(() => {
    Promise.all([
      fetch('/data/guias.json').then((r) => r.json()),
      fetch('/data/destinations.json').then((r) => r.json()),
    ])
      .then(([gs, ds]) => {
        setGuias(gs);
        setDestinos(ds);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="font-sans antialiased text-tinta bg-papel">
      <Seo
        title={PAGINAS.guias.title}
        description={PAGINAS.guias.description}
        image={`${SITE_URL}${PAGINAS.guias.image}`}
        path={PAGINAS.guias.path}
      />

      {/* Cabecera oscura: el Navbar es blanco y necesita fondo. */}
      <header className="bg-tinta">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-32 pb-16">
          <p className="uppercase tracking-[0.22em] text-xs text-white/60">Guías de viaje</p>
          <h1
            className="mt-4 max-w-3xl font-semibold leading-tight text-white"
            style={{ fontSize: 'clamp(2rem, 5vw, 3.25rem)' }}
          >
            Lo que tenés que saber antes de viajar desde Argentina
          </h1>
          <p className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-white/75">
            Visas, vacunas, documentos y la mejor época para cada destino.
            Información verificada en fuentes oficiales, pensada para quien
            sale desde Argentina.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14">
        <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {guias.map((g) => {
            const img = guiaImagen(g, destinos);
            return (
              <li key={g.slug}>
                <Link
                  to={guiaPath(g)}
                  className="group flex h-full flex-col overflow-hidden rounded-sm border border-filete bg-white transition hover:shadow-md"
                >
                  <picture>
                    {isLocalImage(img) && <source srcSet={toWebp(img)} type="image/webp" />}
                    <img
                      src={optimizada(img, 800)}
                      alt=""
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                    />
                  </picture>
                  <div className="flex flex-1 flex-col p-6">
                    <h2 className="text-xl font-semibold leading-snug text-tinta">{g.titulo}</h2>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-tinta/80">{g.bajada}</p>
                    <p className="mt-5 flex items-center justify-between text-xs text-muted">
                      <span>Actualizado en {fechaLarga(g.actualizado)}</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-naranja-texto">
                        Leer <FiArrowRight />
                      </span>
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </main>

      <Footer />
    </div>
  );
};

export default Guias;
