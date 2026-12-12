// Ruta explícita con extensión: en Windows (sin distinción de mayúsculas) conviene no depender de la resolución de carpetas.
import Portfolio from "../Portfolio.jsx";
import ProyectosA from "./ProyectosA.jsx";
import ProyectosB from "./ProyectosB.jsx";
import ProyectosC from "./ProyectosC.jsx";

const VARIANTS = {
  original: Portfolio,
  a: ProyectosA,
  b: ProyectosB,
  c: ProyectosC,
};

/** "03 · Proyectos". Sin parámetro: el original. Con ?proyectos=a|b|c|original se comparan las opciones. */
const HomeProyectos = ({ variant, number = "03" }) => {
  const Component = VARIANTS[variant] ?? ProyectosB;
  return <Component number={number} />;
};

export default HomeProyectos;
