import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import Home from "./pages/Home";
import Sportfolio from "./pages/Sportfolio";
// Ruta explícita a index.jsx (Windows): comparador de variantes del Navbar (?nav=a|b|c|original).
import NavbarSelector from "./components/layout/navbar-variantes/index.jsx";
import ColorModeToggle from "./components/layout/ColorModeToggle";
import { usePageTracking } from "./hooks/usePageTracking";
import { ROUTES } from "./config/navigation";

const App = () => {
  const location = useLocation();

  // Un page_view por ruta: la SPA no recarga, gtag no se entera solo.
  usePageTracking();

  return (
    <>
      {/* Fuera del AnimatePresence: la barra persiste entre páginas y solo
          cambia sus items y el destino del botón según la ruta. */}
      <NavbarSelector />
      <ColorModeToggle />

      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path={ROUTES.portfolio} element={<Home />} />
          <Route path={ROUTES.sportfolio} element={<Sportfolio />} />
          <Route path="*" element={<Navigate to={ROUTES.portfolio} replace />} />
        </Routes>
      </AnimatePresence>
    </>
  );
};

export default App;
