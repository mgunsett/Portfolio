import { lazy, Suspense } from "react";

/**
 * Plantillas de hero que no quedaron como oficiales. Se guardan para
 * reutilizarlas o comparar, y solo se cargan con ?hero=<id> (lazy: no suman
 * peso al bundle del hero oficial).
 *
 *  original → hero con "MATÍAS GUNSETT" (el anterior)
 *  1        → Firma (logo + "for LED Sports" con línea)
 *  3        → Póster (logo inclinado + CTA segmentado)
 *  a / b    → Vestuario con camisetas interactivas por club
 */
const HeroOriginal = lazy(() => import("./HeroOriginal"));
const HeroLogo = lazy(() => import("./HeroLogo"));
const HeroJerseys = lazy(() => import("./HeroJerseys"));

const PLANTILLAS = {
  original: () => <HeroOriginal />,
  1: () => <HeroLogo variant="1" />,
  3: () => <HeroLogo variant="3" />,
  a: () => <HeroJerseys variant="a" />,
  b: () => <HeroJerseys variant="b" />,
};

// eslint-disable-next-line react-refresh/only-export-components
export const esPlantillaHero = (id) => Boolean(id && PLANTILLAS[id]);

const HeroPlantilla = ({ variant }) => {
  const Render = PLANTILLAS[variant];
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh" }} />}>
      <Render />
    </Suspense>
  );
};

export default HeroPlantilla;
