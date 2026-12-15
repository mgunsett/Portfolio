import { featuredPlayers } from "../../../data/players";
import guidoCut from "../../../assets/destacados/guido.webp";
import pioviCut from "../../../assets/destacados/piovi.webp";
import ronaldoCut from "../../../assets/destacados/ronaldo.webp";
import crestPlatense from "../../../assets/escudos/platense.webp";
import crestCruzAzul from "../../../assets/escudos/cruz_azul.webp";
import crestVelez from "../../../assets/escudos/velez.webp";


const EXTRAS = {
  guido_mainero: {
    cutout: guidoCut,
    cutoutAlt: "Guido Mainero conduciendo la pelota con la camiseta de Platense",
    crest: crestPlatense,
    color: "#5A3A26",
    glow: "#C9A27A",
    tag: "Campeón Apertura 2025",
    first: "Guido",
    firstShort: "Guido",
    last: "Mainero",
    domain: "guidomainero.com",
    cutScale: 1,
  },
  gonzalo_piovi: {
    cutout: pioviCut,
    cutoutAlt: "Gonzalo Piovi con la camiseta celeste de Cruz Azul",
    crest: crestCruzAzul,
    color: "#0E3F8C",
    glow: "#3D8BFF",
    tag: "Equipo ideal Liga MX 2024",
    firstShort: "Gonza",
    first: "Gonzalo",
    last: "Piovi",
    domain: "gonzalopiovi.com",
    cutScale: 1,
  },
  ronaldo_martinez: {
    cutout: ronaldoCut,
    cutoutAlt: "Ronaldo Martínez festeja un gol con la camiseta de Vélez Sarsfield, señalando con el dedo",
    crest: crestVelez,
    color: "#9fbbe7",
    glow: "#4D93D6",
    tag: "Goleador Clausura 2025 y 2026",
    firstShort: "Rony",
    first: "Ronaldo",
    last: "Martínez",
    domain: "ronaldomartinez.com",
    cutScale: 1, // cuerpo entero
  },
};

/** Casos destacados con sus extras. Los que no tienen extras se saltean. */
export const CASES = featuredPlayers
  .filter((p) => EXTRAS[p.slug])
  .map((p) => ({ ...p, ...EXTRAS[p.slug], info: p.player }));

export const pad2 = (n) => String(n).padStart(2, "0");

export const N = CASES.length;
export const IDX = CASES.map((_, i) => i);
/** Curva de las transiciones de la sección. */
export const ease = [0.22, 1, 0.36, 1];
