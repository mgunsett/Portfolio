import VariantSwitcher from "../../ui/VariantSwitcher";

const PROYECTOS_OPTIONS = [
  { id: "b", label: "B · Índice (oficial)" },
  { id: "original", label: "Original" },
  { id: "a", label: "A · Deploy" },
  { id: "c", label: "C · Mazo" },
];

/** Comparador de variantes de Proyectos. Aparece solo con ?proyectos=<id>; se apila sobre los de hero/perfil/habilidades. */
const ProyectosSwitcher = ({ current, level = 0 }) => (
  <VariantSwitcher param="proyectos" label="Proyectos" options={PROYECTOS_OPTIONS} current={current} level={level} />
);

export default ProyectosSwitcher;
