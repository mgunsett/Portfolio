import VariantSwitcher from "../../ui/VariantSwitcher";

const PERFIL_OPTIONS = [
  { id: "d", label: "D · Terminal (oficial)" },
  { id: "original", label: "Original" },
  { id: "a", label: "A · Manifiesto" },
  { id: "b", label: "B · Ficha" },
  { id: "c", label: "C · Recorrido" },
  { id: "e", label: "E · Pizarra" },
];

/** Comparador de variantes del Perfil. Aparece solo con ?perfil=<id>; si también hay ?hero=, se apila encima. */
const PerfilSwitcher = ({ current, stacked }) => (
  <VariantSwitcher param="perfil" label="Perfil" options={PERFIL_OPTIONS} current={current} level={stacked ? 1 : 0} />
);

export default PerfilSwitcher;
