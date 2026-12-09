import { useSearchParams } from "react-router-dom";

/** Variante de hero elegida en la URL (?hero=original | 1 | 2 | 3 | a | b). Sin parámetro: original. */
export const useHeroVariant = () => {
  const [params] = useSearchParams();
  return params.get("hero");
};
