import Navbar from "../Navbar";
import NavbarA from "./NavbarA";
import NavbarB from "./NavbarB";
import NavbarC from "./NavbarC";
import NavSwitcher from "./NavSwitcher";
import { useQueryVariant } from "../../../hooks/useHeroVariant";

const VARIANTS = { a: NavbarA, b: NavbarB, c: NavbarC };

/**
 * Selector del Navbar para comparar opciones: ?nav=a|b|c|original.
 * Sin parámetro (o con "original") se monta el Navbar de siempre.
 */
const NavbarSelector = () => {
  const variant = useQueryVariant("nav");
  const Current = VARIANTS[variant] ?? Navbar;
  return (
    <>
      <Current />
      <NavSwitcher current={variant} />
    </>
  );
};

export default NavbarSelector;
