import { useColorMode } from "@chakra-ui/react";
import logoOscuro from "../../../assets/logo-oscuro.png";
import logoClaro3 from "../../../assets/logo-claro3.png";
import { displayName } from "../../../config/brand";
import { useSiteNav } from "../../../hooks/useSiteNav";

/** Lo que muestran las tres opciones: lo mismo que lee el footer original. */
export const useFooter = () => {
  const { colorMode } = useColorMode();
  const { links, switchTo } = useSiteNav();
  const isDark = colorMode === "dark";
  return {
    isDark,
    links,
    switchTo,
    year: new Date().getFullYear(),
    name: displayName(),
    logo: isDark ? logoClaro3 : logoOscuro,
  };
};
