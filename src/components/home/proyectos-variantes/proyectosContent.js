import { projects } from "../../../data/projects";

/** Título de "03 · Proyectos": segunda línea en acento, como Perfil y Habilidades. */
export const TITLE = ["Proyectos", "en producción"];

/** Bajada original de la sección (sin cambios). */
export const LEAD =
  "Landing pages, E-commerce, plataformas y sitios corporativos. El respaldo técnico detrás de cada web: bases de datos, autenticación, pasarelas de pago y paneles de administración.";

export const EASE = [0.22, 1, 0.36, 1];

/** Dominio legible de cada web, sacado de su URL real (sin "www." ni barra final). */
export const hostOf = (url) => {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
};

/** Los proyectos con su índice ("01") y dominio ya calculados. */
export const PROJECTS = projects.map((p, i) => ({
  ...p,
  // Algunas descripciones vienen con saltos de línea del template literal.
  description: p.description.replace(/\s+/g, " ").trim(),
  index: String(i + 1).padStart(2, "0"),
  host: hostOf(p.url),
}));

export const TOTAL = PROJECTS.length;

/** Rango de años real de los proyectos (p. ej. "2024—2026"). */
const YEARS = PROJECTS.map((p) => Number(p.year)).filter(Boolean);
export const YEAR_RANGE = `${Math.min(...YEARS)}—${Math.max(...YEARS)}`;
