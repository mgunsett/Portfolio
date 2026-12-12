import VariantSwitcher from "../../ui/VariantSwitcher";

const CONTACTO_OPTIONS = [
  { id: "original", label: "Original" },
  { id: "a", label: "A · Request" },
  { id: "b", label: "B · Cierre" },
  { id: "c", label: "C · Brief" },
];

/** Comparador de variantes de Contacto. Aparece solo con ?contacto=<id>; se apila sobre los demás comparadores. */
const ContactoSwitcher = ({ current, level = 0 }) => (
  <VariantSwitcher param="contacto" label="Contacto" options={CONTACTO_OPTIONS} current={current} level={level} />
);

export default ContactoSwitcher;
