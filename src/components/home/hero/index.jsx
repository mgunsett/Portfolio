import HeroPortfolio from "../HeroPortfolio";
import HeroPortfolioA from "./HeroPortfolioA";
import HeroPortfolioB from "./HeroPortfolioB";
import HeroPortfolioC from "./HeroPortfolioC";

const VARIANTS = { a: HeroPortfolioA, b: HeroPortfolioB, c: HeroPortfolioC };

/** Hero de la home según ?hero=. Sin parámetro (u "original"): el hero actual. */
const HomeHero = ({ variant }) => {
  const Component = VARIANTS[variant] ?? HeroPortfolio;
  return <Component />;
};

export default HomeHero;
