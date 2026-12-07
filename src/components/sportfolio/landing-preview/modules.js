import results from "../../../assets/landing-preview/results.webp";
import highlights from "../../../assets/landing-preview/highlights.webp";
import stats from "../../../assets/landing-preview/stats.webp";
import heroDesktop from "../../../../public/media/players/gonzalo_piovi.jpeg";
import heroMobile from "../../../../public/media/players/gonzalo_piovi1.webp";
import mockupComposite from "../../../assets/mockup_screen1.webp";

/**
 * Módulos que componen una landing de SportFolio. Lo comparten las tres
 * opciones de la sección 01: misma fuente, tres narrativas distintas.
 *
 * `img` es una captura real del módulo (recortada del mockup de Gonzalo Piovi).
 * Galería y Trayectoria no tienen captura: se dibujan con código.
 */
export const IMAGES = { results, highlights, stats, heroDesktop, heroMobile, mockupComposite };

export const MODULES = [
  {
    id: "portada",
    label: "Portada",
    title: "Tu nombre, en grande",
    text: "Nombre, dorsal, posición, nacionalidad y club actual. Lo primero que ve un club en tres segundos.",
    img: heroDesktop,
    alt: "Portada de la landing de Gonzalo Piovi: nombre en tipografía gigante, dorsal 33, defensor central de Cruz Azul",
  },
  {
    id: "resultados",
    label: "Resultados",
    plan: "pro",
    title: "Partido a partido",
    text: "Último resultado y próximo rival, siempre actualizados. Tu landing muestra que estás en actividad.",
    img: results,
    alt: "Módulo de resultados: último partido Tijuana 2 – 1 Cruz Azul y próximo partido Cruz Azul contra Atlas",
  },
  {
    id: "estadisticas",
    label: "Estadísticas",
    title: "Perfil y atributos",
    text: "Ficha técnica, pie hábil, altura y un radar de atributos con valoración general.",
    img: stats,
    alt: "Módulo de estadísticas: ficha del jugador y radar de atributos con valoración 60",
  },
  {
    id: "highlights",
    label: "Highlights",
    title: "Tus mejores jugadas",
    text: "Videos por temporada, listos para que un ojeador los vea sin descargar nada.",
    img: highlights,
    alt: "Módulo de highlights: tres videos de jugadas destacadas por temporada",
  },
  {
    id: "galeria",
    label: "Galería",
    title: "Fotos que cuentan",
    text: "Tus mejores fotos en cancha y fuera de ella, ordenadas y optimizadas.",
  },
  {
    id: "trayectoria",
    label: "Trayectoria",
    title: "De dónde venís",
    text: "Tu recorrido club por club, de las inferiores al presente.",
  },
  {
    id: "mobile",
    label: "Versión mobile",
    title: "Perfecta en el celular",
    text: "La mayoría de las visitas llegan desde Instagram o WhatsApp: tu landing se ve impecable en cualquier pantalla.",
    img: heroMobile,
    alt: "Versión mobile de la landing de Gonzalo Piovi",
  },
];

export const moduleById = (id) => MODULES.find((m) => m.id === id);

/** Atributos que se ven en el radar del mockup real. */
export const ATTRIBUTES = [
  { label: "Velocidad", value: 82 },
  { label: "Físico", value: 86 },
  { label: "Defensa", value: 88 },
  { label: "Pase", value: 75 },
  { label: "Cabezazo", value: 79 },
  { label: "Anticipación", value: 90 },
];

/** Trayectoria de ejemplo (genérica, solo para ilustrar el módulo). */
export const CAREER = [
  { stage: "Inferiores", club: "Club de origen" },
  { stage: "Debut", club: "Primera División" },
  { stage: "Consolidación", club: "Racing Club" },
  { stage: "Actualidad", club: "Cruz Azul" },
];
