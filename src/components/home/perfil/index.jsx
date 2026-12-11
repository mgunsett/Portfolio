import ProfessionalProfile from "../ProfessionalProfile";
import ProfessionalProfileA from "./ProfessionalProfileA";
import ProfessionalProfileB from "./ProfessionalProfileB";
import ProfessionalProfileC from "./ProfessionalProfileC";

const VARIANTS = {
  original: ProfessionalProfile,
  a: ProfessionalProfileA,
  b: ProfessionalProfileB,
  c: ProfessionalProfileC,
};

/** "01 · Perfil Profesional". Oficial: el original. Con ?perfil=a|b|c se comparan las opciones. */
const HomeProfile = ({ variant, number = "01" }) => {
  const Component = VARIANTS[variant] ?? ProfessionalProfile;
  return <Component number={number} />;
};

export default HomeProfile;
