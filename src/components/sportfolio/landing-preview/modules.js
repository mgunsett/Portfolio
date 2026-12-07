import hero from "../../../assets/landing-preview/rm/hero.webp";
import estadisticas from "../../../assets/landing-preview/rm/estadisticas.webp";
import clubes from "../../../assets/landing-preview/rm/clubes.webp";
import videos from "../../../assets/landing-preview/rm/videos.webp";
import galeria from "../../../assets/landing-preview/rm/galeria.webp";
import prensa from "../../../assets/landing-preview/rm/prensa.webp";
import contact from "../../../assets/landing-preview/rm/contact.webp";
import mobileHero from "../../../assets/landing-preview/rm/mobile-hero.webp";
import fullDesktop from "../../../assets/landing-preview/rm/full-desktop.webp";
import fullMobile from "../../../assets/landing-preview/rm/full-mobile.webp";

/**
 * Módulos de una landing SportFolio, mostrados con la landing real de
 * Ronaldo Martínez (ronaldomartinez.com). Lo comparten todas las opciones
 * de la sección 01.
 *
 * Las capturas salen del sitio corriendo en local (repo mgunsett/ronald_martinez):
 * cada sección a 1440 px y la página completa a 1280 px (desktop) y 390 px (mobile).
 */
export const PLAYER = {
  name: "Ronaldo Martínez",
  url: "https://ronaldomartinez.com",
  domain: "ronaldomartinez.com",
};

export const IMAGES = { hero, estadisticas, clubes, videos, galeria, prensa, contact, mobileHero, fullDesktop, fullMobile };

/** Tamaño de cada captura de sección (px), para reservar el alto antes de cargar. */
export const SIZES = {
  hero: [1440, 900],
  estadisticas: [1440, 648],
  clubes: [1440, 804],
  videos: [1440, 568],
  galeria: [1440, 612],
  prensa: [1440, 652],
  contact: [1440, 812],
  mobileHero: [585, 1266],
};

/**
 * Páginas completas: ancho de diseño, alto total y dónde arranca cada sección.
 * En desktop se recortó el tramo fijado de la galería (scroll horizontal),
 * que en una captura estática queda vacío.
 */
export const FULL = {
  desktop: {
    w: 1280,
    h: 7212,
    offsets: { portada: 0, estadisticas: 800, clubes: 1793, videos: 3015, galeria: 4410, prensa: 5310, contacto: 6196 },
  },
  mobile: {
    w: 390,
    h: 9693,
    offsets: { portada: 0, estadisticas: 844, clubes: 2793, videos: 4320, galeria: 5546, prensa: 7377, contacto: 8327 },
  },
};

export const MODULES = [
  {
    id: "portada",
    label: "Portada",
    title: "Tu nombre, en grande",
    text: "Nombre, dorsal, posición, club y nacionalidad, con tus números de la temporada y el último partido. Lo primero que ve un club.",
    img: hero,
    size: SIZES.hero,
    alt: "Portada de la landing de Ronaldo Martínez: nombre gigante, foto festejando con la camiseta de Vélez y números de la temporada",
  },
  {
    id: "estadisticas",
    label: "Estadísticas",
    title: "Tus números, claros",
    text: "Goles, partidos, asistencias, valoración y atributos, con la ficha técnica completa.",
    img: estadisticas,
    size: SIZES.estadisticas,
    alt: "Módulo de estadísticas: 20 goles, 35 partidos, valoración 8.9 y barras de atributos",
  },
  {
    id: "clubes",
    label: "Trayectoria",
    title: "Club por club",
    text: "Cada club con años, goles, partidos y títulos. Tu carrera entera en una grilla.",
    img: clubes,
    size: SIZES.clubes,
    alt: "Módulo de trayectoria: grilla de clubes con escudo, años, goles y partidos de Ronaldo Martínez",
  },
  {
    id: "videos",
    label: "Videos",
    title: "Tus mejores jugadas",
    text: "Highlights de YouTube y reels de Instagram, listos para que un ojeador los vea sin descargar nada.",
    img: videos,
    size: SIZES.videos,
    alt: "Módulo de videos: highlights Goles 2026 y reels de Instagram",
  },
  {
    id: "galeria",
    label: "Galería",
    title: "Fotos por etapa",
    text: "Tus fotos ordenadas por club, selección y equipos, con visor a pantalla completa.",
    img: galeria,
    size: SIZES.galeria,
    alt: "Módulo de galería: fotos de Ronaldo Martínez separadas en Vélez, Selección y Equipos",
  },
  {
    id: "prensa",
    label: "Prensa",
    title: "Lo que dicen de vos",
    text: "Notas de medios con link a la fuente: el respaldo que un club busca antes de llamar.",
    img: prensa,
    size: SIZES.prensa,
    alt: "Módulo de prensa: nota de Cba24N sobre la convocatoria a la Selección de Paraguay",
  },
  {
    id: "contacto",
    label: "Contacto",
    title: "Un click a tu representante",
    text: "Representación, marketing y redes, cada uno con su link directo.",
    img: contact,
    size: SIZES.contact,
    alt: "Módulo de contacto: Universal Twenty Two, LED Sports Marketing e Instagram",
  },
  {
    id: "mobile",
    label: "Versión mobile",
    title: "Perfecta en el celular",
    text: "La mayoría de las visitas llegan desde Instagram o WhatsApp: tu landing se ve impecable en cualquier pantalla.",
    img: mobileHero,
    size: SIZES.mobileHero,
    alt: "Versión mobile de la landing de Ronaldo Martínez",
  },
];

export const moduleById = (id) => MODULES.find((m) => m.id === id);

/** Atributos reales del sitio (sección Estadísticas). */
export const ATTRIBUTES = [
  { label: "Definición", value: 94 },
  { label: "Velocidad", value: 91 },
  { label: "Juego aéreo", value: 90 },
  { label: "Regate", value: 84 },
  { label: "Presión alta", value: 82 },
  { label: "Visión de juego", value: 79 },
];

/** Números de la temporada (del sitio). */
export const SEASON = [
  { label: "Partidos", value: "35" },
  { label: "Goles", value: "20" },
  { label: "Asistencias", value: "8" },
  { label: "Valoración", value: "8.9" },
];

/** Trayectoria real, del club actual hacia atrás (del sitio). */
export const CAREER = [
  { club: "Vélez Sarsfield", years: "2026 — Hoy", goals: 9 },
  { club: "Talleres", years: "2025 — 2026", goals: 4 },
  { club: "Platense", years: "2024 — 2025", goals: 22, note: "Goleador del torneo" },
  { club: "Resistencia SC", years: "2022", goals: 13 },
  { club: "The Strongest", years: "2021", goals: 3 },
  { club: "Central Norte", years: "2019", goals: 5 },
  { club: "Capiatá", years: "2018", goals: 3 },
  { club: "Cerro Porteño", years: "2015 — 2021", goals: 4, note: "Debut" },
];
