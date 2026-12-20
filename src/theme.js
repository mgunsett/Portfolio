import { extendTheme } from "@chakra-ui/react";

const theme = extendTheme({
  config: {
    initialColorMode: "dark",
    useSystemColorMode: false,
  },
  styles: {
    global: props => ({
      body: {
        bg: props.colorMode === "dark" ? "#0B0B0B" : "#F5F0E6",
        color: props.colorMode === "dark" ? "#F5F0E6" : "#0B0B0B",
      },
    }),
  },
  colors: {
    green: "#2D5A47",
    yellow: "#E8D5A3",
    beige: "#f8f6f1",
    claro: "#f8eedd",
    // Verde de marca aclarado: para texto/acentos verdes sobre fondo oscuro (AA).
    greenSoft: "#7DB39A",
    background: "#0B0B0B",
    surface: "#111111",
    grey: "#686666",
    // Bronce cálido: final del degradé dorado (títulos y bordes premium).
    bronze: "#C9A27A",
    modalbg: "#faf4e5d8",
    // Naranja de marca de LED Sports (isotipo del logo). Solo para su presencia.
    ledOrange: "#F5A00F",
    // Versión oscura para texto naranja sobre fondos claros (contraste AA).
    ledOrangeDark: "#8A4F00",
  },
  fonts: {
    heading: '"Syne", sans-serif',
    body: '"Syne", sans-serif',
    space: '"Space Grotesk", sans-serif',
  },
});

export default theme;
