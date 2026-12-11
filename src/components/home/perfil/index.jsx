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

/** "01 · Perfil Profesional". Oficial: el original. Con ?perfil=a|b|c|d|e se comparan las opciones. */
const HomeProfile = ({ variant, number = "01" }) => {
  const Component = VARIANTS[variant] ?? ProfessionalProfile;
  return <Component number={number} />;
};

export default HomeProfile;
