import VariantSwitcher from "../../ui/VariantSwitcher";

const HABILIDADES_OPTIONS = [
  { id: "original", label: "Original (oficial)" },
  { id: "a", label: "A · Bento" },
  { id: "b", label: "B · Carril" },
  { id: "c", label: "C · Índice" },
  { id: "d", label: "D · Import" },
  { id: "e", label: "E · Órbita" },
];

/** Comparador de variantes de Habilidades. Aparece solo con ?habilidades=<id>; se apila sobre los de hero/perfil. */
const HabilidadesSwitcher = ({ current, level = 0 }) => (
  <VariantSwitcher param="habilidades" label="Habilidades" options={HABILIDADES_OPTIONS} current={current} level={level} />
);

export default HabilidadesSwitcher;
