import { BRAND } from "../../../config/brand";

/** Título de "04 · Contacto": segunda línea en acento, como el resto de la home. */
export const TITLE = ["Contacto", "¿Hablamos?"];

/** Bajada original de la sección (sin cambios). */
export const LEAD =
  "¿Tenés un proyecto web en mente? Contame qué necesitás y lo vemos juntos: desde una landing hasta una aplicación completa. Primera charla sin costo.";

export const FIRST_TALK = "Primera charla sin costo";

export const EASE = [0.22, 1, 0.36, 1];

/** Asunto y cuerpo del mail directo (los mismos que el original). */
export const MAIL_SUBJECT = "Consulta desde tu portfolio";
export const MAIL_BODY = "Hola Matías,\n\nTe contacto porque vi tu portfolio y me gustaría consultarte por...";

/** Mensaje de WhatsApp para la home: público general, no la línea deportiva. */
export const WHATSAPP_MESSAGE = "Hola Matías, vi tu portfolio y quiero consultarte por un proyecto web.";

/** Qué necesita el visitante. `phrase` completa "quiero consultarte por …". */
export const PROJECT_TYPES = [
  { id: "landing", label: "Landing page", code: "landing", phrase: "una landing page" },
  { id: "ecommerce", label: "E-commerce", code: "ecommerce", phrase: "una tienda online (e-commerce)" },
  { id: "app", label: "Aplicación web", code: "app-web", phrase: "una aplicación web a medida" },
  { id: "rediseno", label: "Rediseño", code: "rediseno", phrase: "el rediseño de un sitio que ya tengo" },
  { id: "otro", label: "Otra cosa", code: "otro", phrase: "un proyecto web" },
];

/** Para cuándo. `phrase` es una oración completa. */
export const TIMINGS = [
  { id: "ya", label: "Lo antes posible", code: "asap", phrase: "Lo necesitaría lo antes posible." },
  { id: "mes", label: "Este mes", code: "este-mes", phrase: "Me gustaría arrancar este mes." },
  { id: "meses", label: "En unos meses", code: "en-meses", phrase: "La idea es arrancar en los próximos meses." },
  { id: "explorando", label: "Estoy explorando", code: "explorando", phrase: "Por ahora estoy explorando opciones." },
];

export const findType = (id) => PROJECT_TYPES.find((t) => t.id === id);
export const findTiming = (id) => TIMINGS.find((t) => t.id === id);

/**
 * Arma el mensaje precargado a partir de lo que completó el visitante.
 * Todo es opcional: si falta algo, la frase se arma igual sin huecos.
 */
export const buildMessage = ({ nombre = "", tipo, plazo, detalle = "" } = {}) => {
  const name = nombre.trim();
  const type = findType(tipo);
  const timing = findTiming(plazo);
  const parts = [
    `Hola Matías${name ? `, soy ${name}` : ""}. Vi tu portfolio y quiero consultarte por ${type ? type.phrase : "un proyecto web"}.`,
  ];
  if (timing) parts.push(timing.phrase);
  if (detalle.trim()) parts.push(detalle.trim());
  return parts.join(" ");
};

/** Asunto del mail según el tipo elegido. */
export const buildSubject = (tipo) => {
  const type = findType(tipo);
  return type && type.id !== "otro" ? `Consulta por ${type.label.toLowerCase()} · desde tu portfolio` : MAIL_SUBJECT;
};

/** Redes (en el orden en que conviene mostrarlas en la home). */
export const SOCIALS = [
  { red: "linkedin", label: "LinkedIn", handle: "in/matiasgunsett", href: BRAND.social.linkedin },
  { red: "github", label: "GitHub", handle: "@mgunsett", href: BRAND.social.github },
  { red: "instagram", label: "Instagram", handle: "@mgunsett", href: BRAND.social.instagram },
  { red: "threads", label: "Threads", handle: "@mgunsett", href: BRAND.social.threads },
];

/** Partes del mail para cortarlo en dos líneas en pantallas chicas. */
export const EMAIL_PARTS = (() => {
  const at = BRAND.email.indexOf("@");
  return [BRAND.email.slice(0, at), BRAND.email.slice(at)];
})();
