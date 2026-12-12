// Ruta explícita con extensión: en Windows (sin distinción de mayúsculas) conviene no depender de la resolución de carpetas.
import Contacto from "../../comunes/Contacto.jsx";
import ContactoA from "./ContactoA.jsx";
import ContactoB from "./ContactoB.jsx";
import ContactoC from "./ContactoC.jsx";

/** El original de la home, con su texto y mail de "portfolio". */
const ContactoOriginal = ({ number }) => <Contacto variant="portfolio" number={number} />;

const VARIANTS = {
  original: ContactoOriginal,
  a: ContactoA,
  b: ContactoB,
  c: ContactoC,
};

/** "04 · Contacto". Sin parámetro: el original. Con ?contacto=a|b|c|original se comparan las opciones. */
const HomeContacto = ({ variant, number = "04" }) => {
  const Component = VARIANTS[variant] ?? ContactoOriginal;
  return <Component number={number} />;
};

export default HomeContacto;
