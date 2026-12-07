import { useSearchParams } from "react-router-dom";

/**
 * Variante de una sección elegida por query param (comparador temporal).
 * `useSectionVariant("preview", ["a", "b", "c"])` lee `?preview=a|b|c`.
 * Sin parámetro, o con un valor desconocido, devuelve "original".
 */
export const useSectionVariant = (param, allowed = []) => {
  const [params] = useSearchParams();
  const value = params.get(param);
  return value && allowed.includes(value) ? value : "original";
};

/** true si el parámetro está presente en la URL (aunque valga "original"). */
export const useHasParam = (param) => {
  const [params] = useSearchParams();
  return params.has(param);
};
