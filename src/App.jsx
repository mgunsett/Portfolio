import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
// Navbar oficial: C · Isla (la misma barra en Portfolio y Sportfolio).
import Navbar from "./components/layout/navbar-variantes/NavbarC.jsx";
import ColorModeToggle from "./components/layout/ColorModeToggle";
import { usePageTracking } from "./hooks/usePageTracking";
import { ROUTES } from "./config/navigation";

// Cada página es su propio chunk: quien entra a / no descarga ni ejecuta el
// código de /sportfolio, y al revés. El plugin de SEO agrega en cada HTML un
// <link rel="modulepreload"> a su página, así no se pierde tiempo esperando.
const loadHome = () => import("./pages/Home");
const loadSportfolio = () => import("./pages/Sportfolio");
const Home = lazy(loadHome);
const Sportfolio = lazy(loadSportfolio);

// Con la página ya cargada y el navegador libre, se baja la otra en segundo
// plano para que el salto desde el Navbar siga siendo instantáneo.
const usePrefetchOtherPage = (pathname) => {
  useEffect(() => {
    const load = pathname.startsWith(ROUTES.sportfolio) ? loadHome : loadSportfolio;
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 2000));
    const cancel = window.cancelIdleCallback || clearTimeout;
    let id;
    const start = () => { id = idle(() => load().catch(() => {}), { timeout: 5000 }); };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      if (id) cancel(id);
    };
    // Solo al montar: después de la primera página ya no hace falta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
};

const App = () => {
  const location = useLocation();

  // Un page_view por ruta: la SPA no recarga, gtag no se entera solo.
  usePageTracking();
  usePrefetchOtherPage(location.pathname);

  return (
    <>
      {/* Fuera del AnimatePresence: la barra persiste entre páginas y solo
          cambia sus items y el destino del botón según la ruta. */}
      <Navbar />
      <ColorModeToggle />

      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path={ROUTES.portfolio} element={<Suspense fallback={null}><Home /></Suspense>} />
          <Route path={ROUTES.sportfolio} element={<Suspense fallback={null}><Sportfolio /></Suspense>} />
          <Route path="*" element={<Navigate to={ROUTES.portfolio} replace />} />
        </Routes>
      </AnimatePresence>
    </>
  );
};

export default App;
