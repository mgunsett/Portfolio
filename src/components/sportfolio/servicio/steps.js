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
    n: "01",
    id: "brief",
    title: "Brief",
    text: "Charla inicial con el jugador o su representante: objetivo, material disponible y a quién le habla la web.",
    say: "Primero charlamos: ¿a quién le habla tu web?",
    ask: "Quiero mi web. ¿Por dónde arrancamos?",
    checklist: ["Objetivo", "Material disponible", "A quién le habla"],
  },
  {
    n: "02",
    id: "diseno",
    title: "Diseño",
    text: "Propuesta visual alineada a la identidad del jugador: colores, tipografías y estructura de la historia.",
    say: "Le pongo tu identidad: colores, letras e historia.",
    ask: "¿Y cómo se va a ver?",
  },
  {
    n: "03",
    id: "desarrollo",
    title: "Desarrollo",
    text: "Construcción a medida, con foco en velocidad de carga y experiencia en el celular.",
    say: "La construyo a medida, pensada para el celu.",
    ask: "¿Va a andar bien en el celular?",
  },
  {
    n: "04",
    id: "publicacion",
    title: "Publicación",
    text: "Salida en vivo, materiales listos para redes y seguimiento de las métricas de las primeras semanas.",
    say: "¡Salió! Y con todo listo para tus redes.",
    ask: "¿Y cuándo la vemos en vivo?",
  },
];

export const N_STEPS = STEPS.length;

export const SUBTITLE = "De la primera charla a la web publicada, en cuatro pasos claros.";

/** Curva de salida fuerte, la misma que usan Abanico y Credencial. */
export const EASE = [0.22, 1, 0.36, 1];

export const clamp01 = (v) => Math.min(1, Math.max(0, v));
