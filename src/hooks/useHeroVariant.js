import { useSearchParams } from "react-router-dom";

/** Variante de hero elegida en la URL (?hero=a | b | original). Sin parámetro: original. */
export const useHeroVariant = () => {
  const [params] = useSearchParams();
  return params.get("hero");
};
