import { Children, startTransition, useEffect, useState } from "react";

/**
 * Renderiza a sus hijos recién después de que el navegador pintó lo que está
 * arriba (el hero), de a una sección por vez y en transiciones de React.
 *
 * Por qué: al entrar, React montaba la página entera de una vez —todas las
 * secciones, con sus estilos de Chakra y sus animaciones— en tareas largas de
 * 300 ms o más que demoraban el primer pintado (LCP) y bloqueaban el toque
 * (TBT). Así el hero se pinta primero y el resto se arma sección por sección,
 * cediendo el hilo entre una y otra, cuando nadie está mirando todavía esa
 * parte de la página.
 *
 * No cambia lo que se ve: cada página arranca arriba de todo y las secciones
 * de abajo llegan unos pocos cientos de ms después, en orden, antes de que se
 * pueda hacer scroll hasta ellas. Como solo se agrega contenido debajo, nada
 * de lo ya pintado se mueve. El scroll-spy del Navbar ya reintenta durante
 * unos segundos hasta encontrar todos los ids.
 */
const DeferRender = ({ children }) => {
  const items = Children.toArray(children);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (count >= items.length) return undefined;
    let timer;
    // rAF + setTimeout: la siguiente sección se arma después del próximo
    // pintado, no antes, y en una transición que se puede interrumpir.
    const frame = requestAnimationFrame(() => {
      timer = setTimeout(() => startTransition(() => setCount((c) => c + 1)), 0);
    });
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [count, items.length]);

  return items.slice(0, count);
};

export default DeferRender;
