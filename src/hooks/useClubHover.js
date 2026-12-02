import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Estado de hover compartido entre las camisetas, los chips y la ficha.
 * Cierra con un pequeño delay para poder pasar el mouse de la camiseta a la
 * ficha sin que desaparezca.
 */
export const useClubHover = () => {
  const [active, setActive] = useState(null); // { id, el }
  const timer = useRef();

  const enter = useCallback((id, el) => {
    clearTimeout(timer.current);
    setActive({ id, el });
  }, []);
  const leave = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setActive(null), 220);
  }, []);
  const keep = useCallback(() => clearTimeout(timer.current), []);

  useEffect(() => () => clearTimeout(timer.current), []);
  return { activeId: active?.id ?? null, anchor: active?.el ?? null, enter, leave, keep };
};
