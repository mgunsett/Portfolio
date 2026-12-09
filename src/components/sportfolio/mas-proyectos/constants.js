/**
 * Lo que comparten las tres opciones de "Más proyectos" y no es un componente
 * (va aparte por la regla react-refresh/only-export-components).
 */

export const ALL = "Todos";

/** A partir de cuántos casos aparece el filtro (mismo criterio que la original). */
export const FILTER_FROM = 5;

/** Curva de salida fuerte (la misma familia que usan las otras secciones). */
export const EASE_OUT = [0.23, 1, 0.32, 1];

export const pad2 = (n) => String(n).padStart(2, "0");

/** "https://miguel-rondelli.netlify.app/" → "miguel-rondelli.netlify.app" */
export const domainOf = (url = "") => url.replace(/^https?:\/\//, "").replace(/\/$/, "");

/** Número de camiseta, o "DT" para los cuerpos técnicos (sin número). */
export const shirtOf = (player) => (player.player.number == null ? "DT" : String(player.player.number));

export const countLabel = (n) => `${n} ${n === 1 ? "caso" : "casos"}`;

/** Cantidad de casos por posición, para mostrar al lado de cada filtro. */
export const countBy = (players) =>
  players.reduce((acc, p) => {
    const k = p.player.position;
    acc[k] = (acc[k] || 0) + 1;
    return acc;
  }, {});
