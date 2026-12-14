import { useSearchParams } from "react-router-dom";

/** Valor de un parámetro de variante en la URL (?hero=…, ?perfil=…). Sin parámetro: null (oficial). */
export const useQueryVariant = (name) => {
  const [params] = useSearchParams();
  return params.get(name);
};

/** Variante de hero elegida en la URL (?hero=c | original | a | b). Sin parámetro: el oficial (C). */
export const useHeroVariant = () => useQueryVariant("hero");
