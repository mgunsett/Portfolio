import { BRAND, mailtoLink } from "../../../config/brand";

/**
 * Textos de la sección en Sportfolio. Es copia literal de `COPY.sportfolio`
 * de comunes/Contacto.jsx (allí no se exporta y la original no se toca):
 * mismo texto, mismo asunto y mismo cuerpo de mail, así el `mailto` de las
 * opciones es idéntico al de la publicada.
 */
export const COPY = {
  text: "¿Sos jugador, representante o club? Encontranos en cualquiera de nuestras vías de contacto.",
  mailSubject: "Consulta por una landing page",
  mailBody:
    "Hola Matías,\n\nTe contacto porque vi tu portfolio. Soy (jugador / representante / club) y me gustaría consultarte por...",
};

/** El texto partido en sus dos frases: la pregunta y la invitación. */
export const [QUESTION, INVITE] = COPY.text.split(/(?<=\?)\s+/);

export const MAILTO = mailtoLink(COPY.mailSubject, COPY.mailBody);

export const LINKEDIN_DISPLAY = BRAND.social.linkedin.replace("https://", "");

/** Mensaje que ya va cargado en el chat (el preset de la marca, como en la original). */
export const WA_MESSAGE = BRAND.whatsapp.presetMessage;

/* A · Borrador: la única frase nueva, el empujón para enviar. */
export const CHAT_HINT = "El mensaje ya está escrito. Solo falta enviarlo.";

export const EASE = [0.23, 1, 0.32, 1];

export const clamp01 = (v) => Math.min(1, Math.max(0, v));

/** Movimiento de los hover/active: se apaga con prefers-reduced-motion. */
export const NO_MOTION = { "@media (prefers-reduced-motion: reduce)": { transition: "none !important", animation: "none !important" } };
