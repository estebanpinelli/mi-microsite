import { Link, useSearchParams } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";
import { FiArrowRight, FiSearch, FiX } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import Footer from "../components/Footer";
import DestinoCard from "../components/DestinoCard";
import { isLocalImage, toWebp } from "../utils/images";
import Seo from "../components/Seo";
import { PAGINAS } from "../config/paginas";
import { SITE_URL } from "../config/site";
import { aSlug, armarRegiones, filtrarDestinos } from "../utils/filtroDestinos";

// Estilo de los botones de filtro (región y país): pastilla con borde,
// en tinta cuando está elegida.
const chipClase = (activo) =>
  `inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-200 ${
    activo
      ? "border-tinta bg-tinta text-white"
      : "border-filete bg-white text-tinta hover:border-tinta"
  }`;

const Destinations = () => {
  const [destinos, setDestinos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);

  // El filtro vive en la URL (?region=asia&pais=japon&q=tokio): así una
  // búsqueda se puede compartir por WhatsApp o usar en una publicidad, y
  // el botón "atrás" del navegador la respeta.
  const [searchParams, setSearchParams] = useSearchParams();
  const region = searchParams.get("region") || "";
  const pais = searchParams.get("pais") || "";
  const texto = searchParams.get("q") || "";

  const actualizarFiltro = (cambios) => {
    const nuevos = new URLSearchParams(searchParams);
    Object.entries(cambios).forEach(([clave, valor]) => {
      if (valor) nuevos.set(clave, valor);
      else nuevos.delete(clave);
    });
    // replace: escribir en el buscador no llena el historial del navegador.
    setSearchParams(nuevos, { replace: true, preventScrollReset: true });
  };

  const elegirRegion = (slug) => {
    actualizarFiltro({ region: slug, pais: "" });
    window.gtag?.("event", "filtrar_destinos", { region: slug || "todas" });
  };

  const elegirPais = (slug) => {
    actualizarFiltro({ pais: slug });
    if (slug) window.gtag?.("event", "filtrar_destinos", { region, pais: slug });
  };

  const regiones = useMemo(() => armarRegiones(destinos), [destinos]);
  const regionActiva = regiones.find((r) => r.slug === region);
  const resultados = useMemo(
    () => filtrarDestinos(destinos, { region, pais, texto }),
    [destinos, region, pais, texto]
  );
  const hayFiltro = Boolean(region || pais || texto);

  // Analytics: la búsqueda por texto se registra cuando la persona deja
  // de escribir (1 segundo), no con cada letra.
  useEffect(() => {
    if (texto.trim().length < 3) return;
    const t = setTimeout(() => {
      window.gtag?.("event", "search", { search_term: texto.trim() });
    }, 1000);
    return () => clearTimeout(t);
  }, [texto]);

  // Cada foto con su texto alternativo: Google Imágenes y los lectores de
  // pantalla leen el "alt", y "Banner 1" no le decía nada a ninguno.
  const bannerImages = [
    { src: "/fotobannerborneo.jpg", alt: "Selva y río en Borneo" },
    { src: "/fotobanneribiza.jpg", alt: "Costa de Ibiza" },
    { src: "/fotobannernoruega.jpg", alt: "Fiordos de Noruega" },
    { src: "/fotobannertoscana.jpg", alt: "Colinas de la Toscana" },
  ];

  useEffect(() => {
    const fetchDestinos = async () => {
      try {
        const res = await fetch("/data/destinations.json");
        if (!res.ok) throw new Error("Error en la respuesta del servidor");
        const data = await res.json();
        setDestinos(data.filter((d) => d.publicado !== false));
      } catch (error) {
        setError(error.message);
        console.error("Fallo al obtener destinos:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDestinos();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBannerIndex((prev) => (prev + 1) % bannerImages.length);
    }, 4200);
    return () => clearInterval(interval);
  }, [bannerImages.length]);

  // Título/descripción fijos de esta página (no dependen de si los datos
  // ya cargaron), para que se vean bien desde el primer instante, incluso
  // durante el "Cargando destinos...".
  const seo = (
    <Seo
      title={PAGINAS.destinos.title}
      description={PAGINAS.destinos.description}
      image={`${SITE_URL}${PAGINAS.destinos.image}`}
      path={PAGINAS.destinos.path}
    />
  );

  if (loading)
    return (
      <>
        {seo}
        <div className="min-h-[50vh] grid place-items-center px-6">
          <div className="text-center">
            <div className="w-10 h-10 border-2 border-filete border-t-naranja rounded-full animate-spin mx-auto mb-4" />
            <p className="text-muted text-lg">Cargando destinos...</p>
          </div>
        </div>
      </>
    );

  if (error)
    return (
      <>
        {seo}
        <div className="min-h-[50vh] grid place-items-center px-6">
          <div className="text-center bg-red-50 border border-red-200 rounded-2xl px-8 py-6">
            <p className="text-red-700 font-medium">Error: {error}</p>
          </div>
        </div>
      </>
    );

  if (destinos.length === 0)
    return (
      <>
        {seo}
        <div className="min-h-[50vh] grid place-items-center px-6">
          <p className="text-muted text-lg">No hay destinos disponibles</p>
        </div>
      </>
    );

  return (
    <div className="w-full bg-papel text-tinta">
      {seo}
      {/* HERO BANNER */}
      {/* En mobile el contenido (título grande + párrafo + dos botones
          apilados) no entra en 72vh sin pisar el navbar fijo de arriba —
          apenas se notó al revisar en mobile, porque antes solo se había
          probado en desktop. Por eso en mobile la sección usa una altura
          de pantalla completa (con un piso en px para celulares chicos) y
          recién de md en adelante vuelve al 72vh original. */}
      <section className="relative h-screen min-h-[680px] md:h-[72vh] md:min-h-[540px] overflow-hidden">
        {bannerImages.map((image, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-[1400ms] ease-out ${
              index === currentBannerIndex ? "opacity-100" : "opacity-0"
            }`}
          >
            <picture>
              {isLocalImage(image.src) && (
                <source srcSet={toWebp(image.src)} type="image/webp" />
              )}
              <img
                src={image.src}
                alt={image.alt}
                className="w-full h-full object-cover scale-[1.02]"
              />
            </picture>
            <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/35 to-black/60" />
          </div>
        ))}

        {/* Hero content */}
        <div className="absolute inset-0 flex items-end md:items-center">
          <div className="w-full max-w-7xl mx-auto px-6 md:px-10 pb-14 md:pb-0">
            <div className="max-w-3xl text-white">
              <p className="uppercase tracking-[0.28em] text-xs md:text-sm text-white/80 mb-5">
                Curaduría de viajes
              </p>
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-semibold leading-[1.05] mb-5">
                Explorá el mundo con
                <span className="block font-light italic text-white/95">
                  experiencias memorables
                </span>
              </h1>
              <p className="text-base md:text-xl text-white/90 max-w-2xl leading-relaxed">
                Diseñamos itinerarios con propósito, detalle y estilo para que
                cada destino se convierta en una historia inolvidable.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/contacto"
                  className="inline-flex items-center gap-2 bg-white text-tinta px-6 py-3 rounded-full font-medium hover:bg-naranja-tinte transition-all duration-300 hover:-translate-y-0.5"
                >
                  Planear mi viaje
                  <FiArrowRight className="text-base" />
                </Link>
                <button
                  onClick={() =>
                    document
                      .getElementById("destinos-section")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  className="inline-flex items-center gap-2 border border-white/50 text-white px-6 py-3 rounded-full font-medium hover:bg-white/10 transition-all duration-300"
                >
                  Ver destinos
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Dots indicator */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-20">
          {bannerImages.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentBannerIndex(idx)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === currentBannerIndex
                  ? "w-8 bg-white"
                  : "w-4 bg-white/45 hover:bg-white/70"
              }`}
              aria-label={`Ir al banner ${idx + 1}`}
            />
          ))}
        </div>
      </section>

      {/* DESTINOS: filtro por región / país / texto + cuadrícula.
          Antes era un carrusel horizontal; con filtro conviene una
          cuadrícula, para ver todos los resultados de una vez. */}
      <section id="destinos-section" className="relative py-16 md:py-24 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="mb-8">
            <p className="uppercase tracking-[0.22em] text-xs text-muted mb-3">
              Selección destacada
            </p>
            <h2 className="text-3xl md:text-5xl font-semibold text-tinta">
              Nuestros destinos
            </h2>
          </div>

          {/* Buscador */}
          <div className="relative max-w-xl mb-6">
            <FiSearch
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={texto}
              onChange={(e) => actualizarFiltro({ q: e.target.value })}
              placeholder="¿A dónde querés ir? Ej.: Japón, Alaska, Angkor"
              aria-label="Buscar destino"
              className="w-full rounded-full border border-filete bg-white py-3 pl-11 pr-11 text-tinta placeholder-muted focus:border-naranja focus:outline-none focus:ring-2 focus:ring-naranja [&::-webkit-search-cancel-button]:appearance-none"
            />
            {texto && (
              <button
                type="button"
                onClick={() => actualizarFiltro({ q: "" })}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-muted hover:text-tinta"
                aria-label="Borrar búsqueda"
              >
                <FiX />
              </button>
            )}
          </div>

          {/* Regiones */}
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por región">
            <button
              type="button"
              onClick={() => elegirRegion("")}
              className={chipClase(!region)}
              aria-pressed={!region}
            >
              Todos <span className="opacity-60">{destinos.length}</span>
            </button>
            {regiones.map((r) => (
              <button
                key={r.slug}
                type="button"
                onClick={() => elegirRegion(r.slug)}
                className={chipClase(region === r.slug)}
                aria-pressed={region === r.slug}
              >
                {r.nombre} <span className="opacity-60">{r.cantidad}</span>
              </button>
            ))}
          </div>

          {/* Países de la región elegida (solo si tiene más de uno) */}
          {regionActiva && regionActiva.paises.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filtrar por país">
              <button
                type="button"
                onClick={() => elegirPais("")}
                className={chipClase(!pais)}
                aria-pressed={!pais}
              >
                Todo {regionActiva.nombre}
              </button>
              {regionActiva.paises.map((p) => {
                const slug = aSlug(p);
                return (
                  <button
                    key={slug}
                    type="button"
                    onClick={() => elegirPais(slug)}
                    className={chipClase(pais === slug)}
                    aria-pressed={pais === slug}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          )}

          {/* Cantidad de resultados (aria-live: los lectores de pantalla
              avisan el cambio al filtrar) */}
          <p className="mt-6 text-sm text-muted" aria-live="polite">
            {resultados.length === 1
              ? "1 viaje"
              : `${resultados.length} viajes`}
            {hayFiltro && resultados.length > 0 && (
              <>
                {" · "}
                <button
                  type="button"
                  onClick={() => actualizarFiltro({ region: "", pais: "", q: "" })}
                  className="underline underline-offset-2 text-tinta hover:text-naranja-texto"
                >
                  Ver todos
                </button>
              </>
            )}
          </p>

          {resultados.length > 0 ? (
            <div className="mt-6 grid gap-6 md:gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {resultados.map((destino) => (
                <article key={destino.id}>
                  <DestinoCard destino={destino} />
                </article>
              ))}
            </div>
          ) : (
            // Sin resultados: en vez de una página vacía, la invitación a
            // armar ese viaje a medida.
            <div className="mt-6 rounded-sm border border-filete bg-white px-6 py-12 text-center">
              <h3 className="text-2xl font-semibold text-tinta">
                No tenemos ese destino publicado
              </h3>
              <p className="mt-3 text-muted max-w-xl mx-auto">
                Pero lo armamos a medida: contanos a dónde querés ir y
                diseñamos el viaje para vos.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <a
                  href="https://wa.me/5491164498183?text=Hola%2C%20quiero%20armar%20un%20viaje%20a%20medida."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-tinta px-6 py-3 font-semibold text-white hover:bg-naranja hover:text-tinta transition-colors duration-300"
                >
                  <FaWhatsapp aria-hidden="true" /> Escribinos por WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => actualizarFiltro({ region: "", pais: "", q: "" })}
                  className="inline-flex items-center rounded-full border border-filete bg-white px-6 py-3 font-medium text-tinta hover:border-tinta transition-colors duration-300"
                >
                  Ver todos los destinos
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Destinations;