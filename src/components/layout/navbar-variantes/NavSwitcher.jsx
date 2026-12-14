import { useSearchParams } from "react-router-dom";
import VariantSwitcher from "../../ui/VariantSwitcher";

const NAV_OPTIONS = [
  { id: "original", label: "Original" },
  { id: "a", label: "A · Editor" },
  { id: "b", label: "B · Índice" },
  { id: "c", label: "C · Isla" },
];

// Comparadores que pueden estar abiertos a la vez (Home y Sportfolio).
const OTHER_SWITCHERS = ["hero", "perfil", "habilidades", "proyectos", "contacto"];

/**
 * Comparador del Navbar. Aparece solo con ?nav=<id>, en las dos rutas, y se
 * apila arriba de los demás comparadores presentes para no taparlos.
 */
const NavSwitcher = ({ current }) => {
  const [params] = useSearchParams();
  const level = OTHER_SWITCHERS.filter((p) => params.has(p)).length;
  return <VariantSwitcher param="nav" label="Navbar" options={NAV_OPTIONS} current={current} level={level} />;
};

export default NavSwitcher;
