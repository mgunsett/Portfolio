import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { useSiteNav } from "../../../hooks/useSiteNav";
import { scrollToSection } from "../../../utils/scrollToSection";

/**
 * Hooks compartidos por las variantes A/B/C del Navbar.
 * Ninguno toca la config: todo sale de useSiteNav (navigation.js).
 */

/**
 * Scroll-spy: id de la sección que cruza la franja del 40–45% del viewport.
 *
 * Las secciones aparecen recién después de la transición de página
 * (AnimatePresence mode="wait"), así que se re-consulta el DOM unos segundos
 * hasta encontrar todas. Si la franja cae sobre una sección sin id (p. ej.
 * Partners), se conserva la última activa.
 */
export const useActiveSection = (ids) => {
  const { pathname } = useLocation();
  const [active, setActive] = useState(ids[0] ?? null);
  const key = ids.join("|");

  // Al cambiar de página, vuelve a la primera sección (ajuste en render).
  const [lastKey, setLastKey] = useState(key);
  if (lastKey !== key) {
    setLastKey(key);
    setActive(ids[0] ?? null);
  }

  useEffect(() => {
    const list = key.split("|");
    const visible = new Set();
    const observed = new Set();

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) visible.add(e.target.id);
          else visible.delete(e.target.id);
        });
        // La última en orden de documento gana: es la que acaba de entrar a la franja.
        const current = list.filter((id) => visible.has(id)).pop();
        if (current) setActive(current);
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 },
    );

    const attach = () => {
      list.forEach((id) => {
        if (observed.has(id)) return;
        const el = document.getElementById(id);
        if (el) {
          io.observe(el);
          observed.add(id);
        }
      });
      return observed.size === list.length;
    };

    let tries = 0;
    const timer = window.setInterval(() => {
      tries += 1;
      if (attach() || tries > 20) window.clearInterval(timer);
    }, 250);
    attach();

    return () => {
      window.clearInterval(timer);
      io.disconnect();
    };
  }, [key, pathname]);

  return active;
};

/** Dirección del scroll: true cuando hay que esconder la barra (bajando, pasado el umbral). */
export const useHideOnScroll = (threshold = 120) => {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const update = () => {
      const y = window.scrollY;
      const delta = y - lastY;
      if (y < threshold) setHidden(false);
      else if (delta > 6) setHidden(true);
      else if (delta < -6) setHidden(false);
      lastY = y;
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  return hidden;
};

/**
 * Destino del botón que cambia de página. Conserva solo ?nav= (para comparar
 * la misma variante en las dos rutas); los demás parámetros son de cada página.
 */
export const useSwitchTarget = () => {
  const { switchTo } = useSiteNav();
  const [params] = useSearchParams();
  const nav = params.get("nav");
  return {
    ...switchTo,
    to: { pathname: switchTo.to, search: nav ? `?nav=${nav}` : "" },
  };
};

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Estado del menú desplegable con lo que pide la accesibilidad:
 * - se cierra al cambiar de ruta y con Escape (y devuelve el foco al botón);
 * - bloquea el scroll de la página mientras está abierto;
 * - atrapa el foco dentro de `trapRef` (barra + panel).
 */
export const useNavMenu = () => {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const trapRef = useRef(null);
  const toggleRef = useRef(null);

  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  const close = useCallback(() => setOpen(false), []);
  const toggle = useCallback(() => setOpen((v) => !v), []);

  useEffect(() => {
    if (!open) return undefined;

    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";

    // Primer foco dentro del panel (no el botón, que ya lo tenía).
    const first = trapRef.current?.querySelector("[data-nav-panel] " + FOCUSABLE.split(", ")[0]);
    first?.focus({ preventScroll: true });

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus({ preventScroll: true });
        return;
      }
      if (e.key !== "Tab" || !trapRef.current) return;

      const items = [...trapRef.current.querySelectorAll(FOCUSABLE)].filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      );
      if (!items.length) return;
      const firstEl = items[0];
      const lastEl = items[items.length - 1];

      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      } else if (!trapRef.current.contains(document.activeElement)) {
        e.preventDefault();
        firstEl.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      html.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return { open, setOpen, close, toggle, trapRef, toggleRef };
};

/** Cierra el menú y, cuando ya se liberó el scroll, viaja a la sección. */
export const selectSection = (close, sectionId, delay = 220) => {
  close();
  window.setTimeout(() => scrollToSection(sectionId), delay);
};

/**
 * Colores de la barra según el modo. Todos los pares texto/fondo pasan AA:
 * greenSoft (#7DB39A) sobre #111 ≈ 8:1, green (#2D5A47) sobre #F5F0E6 ≈ 7:1.
 */
export const useNavTokens = (colorMode) => {
  const dark = colorMode === "dark";
  return {
    dark,
    text: dark ? "#F5F0E6" : "#0B0B0B",
    muted: dark ? "rgba(245,240,230,0.66)" : "rgba(11,11,11,0.66)",
    accent: dark ? "greenSoft" : "green",
    hot: dark ? "yellow" : "green",
    bar: dark ? "rgba(17,17,17,0.82)" : "rgba(245,240,230,0.86)",
    panel: dark ? "rgba(11,11,11,0.96)" : "rgba(245,240,230,0.97)",
    line: dark ? "whiteAlpha.200" : "blackAlpha.200",
    chip: dark ? "whiteAlpha.100" : "blackAlpha.50",
    focus: dark ? "#E8D5A3" : "#2D5A47",
  };
};

/** Estilo de foco visible común. */
export const focusRing = (t) => ({
  _focusVisible: { outline: `2px solid ${t.focus}`, outlineOffset: "2px", boxShadow: "none" },
});
