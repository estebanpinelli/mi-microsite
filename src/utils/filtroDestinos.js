// Lógica del filtro de /destinos: por región, por país y por texto.
// Cada destino de destinations.json trae "region" (ej. "Asia") y
// "paises" (ej. ["Vietnam", "Camboya"]). Ver DATOS-DESTINOS.md.

// Orden fijo de las regiones en los botones. Solo se muestran las que
// tienen al menos un viaje publicado.
const ORDEN_REGIONES = ["Asia", "Europa", "África", "Oceanía", "América"];

// Saca tildes y pasa a minúsculas, así "japon" encuentra "Japón" y
// "?region=africa" encuentra "África".
export const normalizar = (texto = "") =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

// Versión para la URL: "Nueva Zelanda" -> "nueva-zelanda".
export const aSlug = (texto) => normalizar(texto).replace(/\s+/g, "-");

// Regiones con sus países y la cantidad de viajes de cada una.
export const armarRegiones = (destinos) => {
  const porRegion = new Map();
  for (const d of destinos) {
    if (!d.region) continue;
    if (!porRegion.has(d.region)) {
      porRegion.set(d.region, { nombre: d.region, cantidad: 0, paises: new Set() });
    }
    const r = porRegion.get(d.region);
    r.cantidad += 1;
    (d.paises || []).forEach((p) => r.paises.add(p));
  }
  return [...porRegion.values()]
    .sort(
      (a, b) =>
        (ORDEN_REGIONES.indexOf(a.nombre) + 1 || 99) -
        (ORDEN_REGIONES.indexOf(b.nombre) + 1 || 99)
    )
    .map((r) => ({
      ...r,
      slug: aSlug(r.nombre),
      paises: [...r.paises].sort((a, b) => a.localeCompare(b, "es")),
    }));
};

// El texto se busca en el nombre del viaje, sus países, su región y la
// descripción corta (ahí están las ciudades: Tokio, Banff, Angkor...).
// No se busca en el itinerario completo: es tan largo que casi cualquier
// palabra aparece en varios viajes (ej. el "Puente Japonés" de Hoi An
// haría que "japón" mostrara también Vietnam).
const textoBuscable = (d) =>
  normalizar(
    [d.nombre, d.region, ...(d.paises || []), d.descripcion].join(" ")
  );

export const filtrarDestinos = (destinos, { region, pais, texto }) => {
  const q = normalizar(texto);
  return destinos.filter((d) => {
    if (region && aSlug(d.region || "") !== region) return false;
    if (pais && !(d.paises || []).some((p) => aSlug(p) === pais)) return false;
    if (q && !q.split(/\s+/).every((palabra) => textoBuscable(d).includes(palabra)))
      return false;
    return true;
  });
};
