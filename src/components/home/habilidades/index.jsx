import Habilidades from "../Habilidades";
import HabilidadesA from "./HabilidadesA";
import HabilidadesB from "./HabilidadesB";
import HabilidadesC from "./HabilidadesC";

const VARIANTS = {
  original: Habilidades,
  a: HabilidadesA,
  b: HabilidadesB,
  c: HabilidadesC,
};

/** "02 · Habilidades". Oficial: original. Con ?habilidades=a|b|c|original se comparan las opciones. */
const HomeHabilidades = ({ variant, number = "02" }) => {
  const Component = VARIANTS[variant] ?? Habilidades;
  return <Component number={number} />;
};

export default HomeHabilidades;
