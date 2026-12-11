import Habilidades from "../Habilidades";
import HabilidadesA from "./HabilidadesA";
import HabilidadesB from "./HabilidadesB";
import HabilidadesC from "./HabilidadesC";
import HabilidadesD from "./HabilidadesD";
import HabilidadesE from "./HabilidadesE";

const VARIANTS = {
  original: Habilidades,
  a: HabilidadesA,
  b: HabilidadesB,
  c: HabilidadesC,
  d: HabilidadesD,
  e: HabilidadesE,
};

/** "02 · Habilidades". Oficial: D · Import (elegida). Con ?habilidades=original||b|c|d|e|original se comparan las opciones. */
const HomeHabilidades = ({ variant, number = "02" }) => {
  const Component = VARIANTS[variant] ?? HabilidadesD;
  return <Component number={number} />;
};

export default HomeHabilidades;
