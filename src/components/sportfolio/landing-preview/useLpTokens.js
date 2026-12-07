import { useColorModeValue } from "@chakra-ui/react";

/**
 * Colores de la sección 01 según el modo. Los "dispositivos" y las tarjetas
 * con capturas son siempre oscuros (son pantallas); lo que cambia es el texto
 * y los acentos que viven sobre el fondo de la página.
 */
export const useLpTokens = () => ({
  accent: useColorModeValue("green", "yellow"),
  muted: useColorModeValue("blackAlpha.800", "whiteAlpha.700"),
  dim: useColorModeValue("blackAlpha.700", "whiteAlpha.600"),
  line: useColorModeValue("blackAlpha.200", "whiteAlpha.200"),
  panel: useColorModeValue("blackAlpha.50", "whiteAlpha.50"),
});
