import HeroPortfolio from "../HeroPortfolio";
import HeroPortfolioA from "./HeroPortfolioA";
import HeroPortfolioB from "./HeroPortfolioB";
import HeroPortfolioC from "./HeroPortfolioC";

const VARIANTS = { original: HeroPortfolio, a: HeroPortfolioA, b: HeroPortfolioB, c: HeroPortfolioC };

/** Hero de la home. Oficial: C · Scroll (elegido). Con ?hero=original|a|b se ven las otras opciones. */
const HomeHero = ({ variant }) => {
  const Component = VARIANTS[variant] ?? HeroPortfolioC;
  return <Component />;
};

export default HomeHero;
