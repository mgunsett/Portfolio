import { BRAND } from "../../../config/brand";

/**
 * Datos y estilos comunes de las opciones de footer de Sportfolio.
 * El contenido es el mismo del footer original (comunes/Footer.jsx): marca,
 * links de la página, salto a la otra página, redes, partner y derechos.
 */

export const EASE = [0.23, 1, 0.32, 1];

/** Mismas redes, mismo orden y mismo evento (origen "footer") que el original. */
export const SOCIALS = [
  { red: "instagram", label: "Instagram", href: BRAND.social.instagram },
  { red: "threads", label: "Threads", href: BRAND.social.threads },
  { red: "github", label: "GitHub", href: BRAND.social.github },
];

export const RIGHTS = "Todos los derechos reservados.";

/** Alt del logo de LED Sports, igual que en el original. */
export const PARTNER_ALT = "LED Sports, agencia de marketing deportivo";

/** Movimiento de hover/active: se apaga con prefers-reduced-motion. */
export const NO_MOTION = {
  "@media (prefers-reduced-motion: reduce)": { transition: "none !important", animation: "none !important" },
};

/** Anillo de foco visible para los links (color según el modo). */
export const focusRing = (color) => ({
  outline: "2px solid",
  outlineColor: color,
  outlineOffset: "3px",
  borderRadius: "4px",
});
