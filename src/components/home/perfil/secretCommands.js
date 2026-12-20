/**
 * Comandos secretos de la terminal. No se listan en `help`, ni en las pestañas,
 * ni en ningún texto del sitio: solo responden a quien escribe la palabra.
 */
const SECRETS = new Map([
  ["colon", "colon"], ["sabalero", "colon"], ["raza", "colon"],
  ["dios", "dios"], ["jesus", "dios"], ["padre", "dios"],
]);

/** Ignora mayúsculas y tildes ("Colón", "JESÚS"). */
export const findSecret = (raw) =>
  SECRETS.get(raw.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
