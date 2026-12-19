import React from "react";
import ReactDOM from "react-dom/client";
import { ChakraProvider, ColorModeScript } from "@chakra-ui/react";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import theme from "./theme";
import { initAnalytics } from "./lib/analytics";

initAnalytics();

const render = () =>
  ReactDOM.createRoot(document.getElementById("root")).render(
    <ChakraProvider theme={theme}>
      <ColorModeScript initialColorMode={theme.config.initialColorMode} />
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ChakraProvider>
  );

// La pantalla de carga (inline en index.html) avisa cuándo montar: justo antes
// de abrirse, así el hero hace su entrada a la vista y no detrás de ella.
// El JS ya se descargó en paralelo; si no hay pantalla de carga, monta ya.
const preloader = window.__mgPreloader;
if (preloader) preloader.mount.then(render);
else render();
