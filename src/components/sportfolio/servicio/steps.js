/**
 * Lo que comparten las opciones de "03 · Desarrollo": los cuatro pasos del
 * proceso (mismos textos que la sección original) y las líneas de voz que usan
 * las opciones donde aparece Matías.
 *
 * - `say`: lo que dice el avatar en el globo (opción A).
 * - `ask`: la pregunta del jugador que abre cada paso en el chat (opción B).
 */
export const STEPS = [
  {
    n: "1",
    id: "brief",
    title: "Brief",
    text: "Charla inicial con el jugador o su representante: objetivo, material disponible y a quién le habla la web.",
    say: "Primera charla: ¿qué quieres lograr con tu web?",
    ask: "Quiero mi web. ¿Por dónde arrancamos?",
    checklist: ["Objetivo", "Material disponible", "A quién le habla"],
    perfil: "Charla"
  },
  {
    n: "2",
    id: "diseno",
    title: "Diseño",
    text: "Propuesta visual alineada a la identidad del jugador: colores, tipografías y estructura de la historia.",
    say: "Le pongo tu identidad: colores, letras e historia.",
    ask: "¿Y cómo se va a ver?",
    perfil: "Mockup y prototipo"
  },
  {
    n: "3",
    id: "desarrollo",
    title: "Desarrollo",
    text: "Construcción a medida, con foco en velocidad de carga y experiencia en el celular.",
    say: "La construyo a medida, pensada para cualquuier dispositivo.",
    ask: "¿Va a andar bien en el celular?",
    perfil: "Desarrollo"
  },
  {
    n: "4",
    id: "publicacion",
    title: "Publicación",
    text: "Salida en vivo, materiales listos para redes y seguimiento de las métricas de las primeras semanas.",
    say: "¡Sale a la cancha! Y con todo listo para tus redes.",
    ask: "¿Y cuándo la vemos en vivo?",
    perfil: "A producción"
  },
];

export const N_STEPS = STEPS.length;

export const SUBTITLE = "De la primera charla a la web publicada, en cuatro simples pasos.";

/** Curva de salida fuerte, la misma que usan Abanico y Credencial. */
export const EASE = [0.22, 1, 0.36, 1];

export const clamp01 = (v) => Math.min(1, Math.max(0, v));
