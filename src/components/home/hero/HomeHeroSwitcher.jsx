import VariantSwitcher from "../../ui/VariantSwitcher";

/** Comparador de variantes del Hero de la home. Aparece solo con ?hero=<id>. */
const HOME_HERO_OPTIONS = [
  { id: "c", label: "C · Scroll (oficial)" },
  { id: "original", label: "Original" },
  { id: "a", label: "A · Editorial" },
  { id: "b", label: "B · Código" },
];

const HomeHeroSwitcher = ({ current }) => (
  <VariantSwitcher param="hero" label="Hero" options={HOME_HERO_OPTIONS} current={current} />
);

export default HomeHeroSwitcher;
