import VariantSwitcher from "../../ui/VariantSwitcher";

const HABILIDADES_OPTIONS = [
  { id: "d", label: "D · Import (oficial)" },
  { id: "original", label: "Original" },
  { id: "a", label: "A · Bento" },
  { id: "b", label: "B · Carril" },
  { id: "c", label: "C · Índice" },
  { id: "e", label: "E · Órbita" },
];

/** Comparador de variantes de Habilidades. Aparece solo con ?habilidades=<id>; se apila sobre los de hero/perfil. */
const HabilidadesSwitcher = ({ current, level = 0 }) => (
  <VariantSwitcher param="habilidades" label="Habilidades" options={HABILIDADES_OPTIONS} current={current} level={level} />
);

export default HabilidadesSwitcher;
