import { BRAND } from "../../../config/brand";

/**
 * Contenido común a las variantes de "01 · Perfil Profesional".
 *
 * El hero C ya muestra las métricas (BRAND.stats), así que el perfil no las
 * repite: cuenta a quién ayuda Matías, cómo trabaja y con quién.
 *
 * Todo sale de textos que ya existen en el sitio (perfil original, claimDev,
 * pasos de /sportfolio y la alianza con LED Sports). Lo que es redacción nueva
 * está marcado con «NUEVO» para validarlo.
 */

export const TITLE = ["Perfil", "Profesional"];

/** Párrafo del perfil original, sin cambios. */
export const INTRO =
  `Desarrollador front-end especializado en presencia digital para el deporte ` +
  `profesional. Trabajo para ${BRAND.partner.name} ,   de forma directa con ` +
  `jugadores y agentes, construyendo sitios que no son solo una tarjeta ` +
  `de presentación: sino una herramienta de difusión, negociación y marca personal.`;

/**
 * Frase-manifiesto (opción A): recorte del párrafo original. `hl` marca las
 * palabras que se destacan con el color de acento.
 */
export const MANIFESTO = [
  { w: "Sitios" }, { w: "que" }, { w: "no" }, { w: "son" }, { w: "solo" }, { w: "una" },
  { w: "tarjeta" }, { w: "de" }, { w: "presentación:" }, { w: "son" }, { w: "una" },
  { w: "herramienta" }, { w: "de" },
  { w: "difusión,", hl: true }, { w: "negociación", hl: true }, { w: "y" },
  { w: "marca", hl: true }, { w: "personal.", hl: true },
];

/** A quién ayuda (mismos actores que nombra Contacto). */
export const AUDIENCE = ["Jugadores", "Agentes", "Clubes"];

/**
 * Cómo trabaja. Los textos salen de claimDev y de los pasos de /sportfolio
 * (steps.js); los títulos cortos son redacción nueva («NUEVO»).
 */
export const PILLARS = [
  {
    id: "deporte",
    title: "Presencia digital para el deporte", // NUEVO (título)
    text: "Sitios que no son solo una tarjeta de presentación: una herramienta de difusión, negociación y marca personal.",
  },
  {
    id: "react",
    title: "React, a medida", // NUEVO (título)
    text: "Interfaces y aplicaciones web a medida, rápidas y pensadas para el usuario final.",
  },
  {
    id: "rendimiento",
    title: "Rápido y en el celular", // NUEVO (título)
    text: "Construcción a medida, con foco en velocidad de carga y experiencia en el celular.",
  },
  {
    id: "identidad",
    title: "Identidad propia", // NUEVO (título)
    text: "Propuesta visual alineada a la identidad de cada cliente: colores, tipografías y estructura de la historia.",
  },
];

/** Alianza (textos de sportfolio/partners/alliance.js). */
export const PARTNER = BRAND.partner;
export const ALLIANCE_TAGLINE = `Creando para ${BRAND.partner.name} la web de cada profesional, agencia ó club.`; // adaptado de TAGLINE
export const ALLIANCE_SPLIT = [
  { who: BRAND.name_first, role: "Diseño y web" },
  { who: BRAND.partner.name, role: "Marca y contenido" },
];

export const ROLE = BRAND.roleSecondary; // "Front-End Developer · React.js"
export const SPECIALTY = BRAND.role; // "Landing Deportiva"
export const SPECIALTY_BRAND = BRAND.service; // "SportFolio"

export const STACK = ["React", "Vite", "Chakra UI", "Framer Motion", "Node.js", "Firebase", "PostgreSQL", "Figma"];

export const AVATAR_POINT_ALT = "Ilustración 3D de Matías Gunsett señalando hacia abajo";

export const EASE = [0.22, 1, 0.36, 1];
