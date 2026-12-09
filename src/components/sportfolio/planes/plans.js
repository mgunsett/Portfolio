import { BRAND } from "../../../config/brand";

/**
 * Los tres modelos que se pueden contratar. Fuente única: la usan la sección
 * original (Plans.jsx) y las tres opciones del comparador.
 *
 * Son acumulativos: cada plan suma prestaciones sobre el anterior (`inherits`).
 * Sin precios a propósito: el presupuesto se arma en la primera charla.
 */
export const PLANS = [
  {
    id: "basica",
    name: "Landing Básica",
    short: "Básica",
    scope: null,
    audience: "Para cualquier jugador que todavía no tiene un sitio propio, sea o no de LED Sports.",
    inherits: null,
    features: [
      "Landing de una página con diseño exclusivo, sin plantillas",
      "Perfil, estadísticas standard, posición y trayectoria por club",
      "Galería de fotos y videos destacados",
      "Optimizada para mobile y para compartir por WhatsApp",
      "Contacto directo para clubes y representantes",
      "Dominio propio y puesta en línea",
    ],
    featured: false,
    withPartner: false,
    ctaMessage:
      "Hola Matías, me interesa la Landing Básica para un jugador. ¿Cómo seguimos?",
  },
  {
    id: "pro",
    name: "Landing Pro",
    short: "Pro",
    scope: "Resultados actualizados",
    audience:
      "Para el jugador en actividad que necesita mostrar su presente, no solo su historia.",
    inherits: "Todo lo de la Landing Básica +",
    features: [
      "Resultados actualizados: último partido y próximo rival",
      "Estadísticas de temporada y atributos del jugador",
      "Sección de highlights en video",
      "Actualización de datos durante la temporada",
      "Posicionamiento en buscadores optimizado",
    ],
    featured: true,
    badge: "Más elegida",
    withPartner: true,
    ctaMessage:
      "Hola Matías, me interesa la Landing Pro con resultados actualizados. ¿Cómo seguimos?",
  },
  {
    id: "premium",
    name: "Web Premium",
    short: "Premium",
    scope: "Home principal + 2 páginas personalizadas",
    audience:
      "Para el jugador o el club que necesita un sitio completo, con secciones propias.",
    inherits: "Todo lo de la Landing Pro +",
    features: [
      "Home principal + 2 páginas a medida (carrera, prensa, fundación…)",
      "Sección de prensa y notas, con carga de novedades",
      "Versión en inglés para el mercado externo",
      "Optimización para buscadores (SEO) incluida",
      "Estrategia de marca y lanzamiento a cargo de LED Sports",
    ],
    featured: false,
    withPartner: true,
    ctaMessage:
      "Hola Matías, me interesa la Web Premium (home + 2 páginas). ¿Cómo seguimos?",
  },
];

export const PLANES_SUBTITLE =
  "Tres alcances posibles. Elegís hasta dónde llega el sitio y el presupuesto se arma sobre eso.";

export const FIRST_TALK = "Primera charla sin costo";

export const PARTNER_NOTE = `La Landing Pro y la Web Premium se hacen para ${BRAND.partner.name}, que aporta el contenido, las estadísticas y el material audiovisual del jugador. La Landing Básica es para cualquier jugador.`;

/** Rótulo de la lista: el "todo lo del plan anterior +", o el genérico del primero. */
export const listLabel = (plan) => plan.inherits ?? "Todo lo que incluye";

/** Prestaciones totales de cada plan (acumulativas): 6, 11, 16. */
export const totalFeatures = (index) =>
  PLANS.slice(0, index + 1).reduce((sum, p) => sum + p.features.length, 0);

export const FEATURED_INDEX = Math.max(0, PLANS.findIndex((p) => p.featured));

export const pad2 = (n) => String(n).padStart(2, "0");

export const EASE = [0.23, 1, 0.32, 1];
