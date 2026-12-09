import { players } from "../../../data/players";
import { BRAND } from "../../../config/brand";

/**
 * Contenido compartido de las opciones de "Partners".
 *
 * Nada de esto es inventado: el reparto de tareas y la frase de cierre salen de
 * la propia web de LED Sports (repo LedSports → Pages/Sportfolio.jsx y la pieza
 * "¿Qué hace cada uno?"), y la nota del plan sale de Plans.jsx.
 */

export const PARTNER = BRAND.partner;

/** Qué pone cada parte. Mismas palabras que usa LED Sports en su sitio. */
export const SIDES = [
  {
    id: "mg",
    who: BRAND.person,
    role: "Diseño y web",
    items: [
      { title: "Diseño", text: "Una identidad visual propia del jugador o club." },
      { title: "Desarrollo", text: "Web a medida, rápida y adaptable." },
      { title: "Dominio y updates", text: "Su nombre como dominio y datos al día." },
    ],
  },
  {
    id: "led",
    who: BRAND.partner.name,
    role: "Marca y contenido",
    items: [
      { title: "Contenido y fotos", text: "Producción audiovisual de cada jugador." },
      { title: "Estadísticas", text: "Datos de temporada, listos para publicar." },
      { title: "Marca personal", text: "Estrategia y presencia en redes." },
    ],
  },
];

export const TAGLINE = "LED Sports pone el contenido; SportFolio construye la web.";

/** Lo que el plan Web Premium ya promete (ver Plans.jsx). */
export const PLAN_NOTE = "La Landing Pro y la Web Premium se hacen para LED Sports. La Landing Básica está abierta a cualquier jugador, sea o no de LED.";

/**
 * Casos que LED Sports presenta como trabajo conjunto en su página de
 * Sportfolio (SPORTFOLIO_CASES en el repo LedSports).
 */
const JOINT_SLUGS = ["guido_mainero", "gonzalo_piovi", "ronaldo_martinez", "cain_fara"];

/**
 * Jugadores con landing hecha por Matías que también figuran en el plantel de
 * LED Sports (cruce de data/players.js con src/data/jugadores.js del repo
 * LedSports). Si cambia el plantel, se edita esta lista.
 */
const SHARED_SLUGS = [
  ...JOINT_SLUGS,
  "hector_fertoli",
  "ivan_colman",
  "lisandro_alzugaray",
  "andres_zanini",
  "ezequiel_piovi",
  "polaco_fydriszewski",
  "matias_dibenedetto",
  "facundo_callejo",
  "jp_ruizgomez",
];

const bySlug = (slug) => players.find((p) => p.slug === slug);
const toCase = (p) => ({ slug: p.slug, name: p.player.name, club: p.player.club, url: p.url });

export const JOINT_CASES = JOINT_SLUGS.map(bySlug).filter(Boolean).map(toCase);
export const SHARED_PLAYERS = SHARED_SLUGS.map(bySlug).filter(Boolean).map(toCase);

/** Dominio legible de una URL ("https://www.x.com/" → "x.com"). */
export const domainOf = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
