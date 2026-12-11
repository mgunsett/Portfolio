import ProfessionalProfile from "../ProfessionalProfile";
import ProfessionalProfileA from "./ProfessionalProfileA";
import ProfessionalProfileB from "./ProfessionalProfileB";
import ProfessionalProfileC from "./ProfessionalProfileC";
import ProfessionalProfileD from "./ProfessionalProfileD";
import ProfessionalProfileE from "./ProfessionalProfileE";

const VARIANTS = {
  original: ProfessionalProfile,
  a: ProfessionalProfileA,
  b: ProfessionalProfileB,
  c: ProfessionalProfileC,
  d: ProfessionalProfileD,
  e: ProfessionalProfileE,
};

/** "01 · Perfil Profesional". Oficial: D · Terminal (elegida). Con ?perfil=original||b|c|d|e se comparan las opciones. */
const HomeProfile = ({ variant, number = "01" }) => {
  const Component = VARIANTS[variant] ?? ProfessionalProfileD;
  return <Component number={number} />;
};

export default HomeProfile;
