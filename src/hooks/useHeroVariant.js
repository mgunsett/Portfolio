import { useSearchParams } from "react-router-dom";

/** Variante de hero elegida en la URL (?hero=sello | original | 1 | 3 | a | b). Sin parámetro: el oficial (Sello). */
export const useHeroVariant = () => {
  const [params] = useSearchParams();
  return params.get("hero");
};
