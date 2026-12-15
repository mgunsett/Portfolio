import PageWrapper from "../layouts/PageWrapper";
import SeoHead from "../components/layout/SeoHead";
import Hero from "../components/sportfolio/Hero";
import HeroSwitcher from "../components/sportfolio/HeroSwitcher";
import HeroPlantilla, { esPlantillaHero } from "../plantillas/hero";
import { useHeroVariant, useQueryVariant } from "../hooks/useHeroVariant";
import LandingPreview from "../components/sportfolio/LandingPreview";
import DestacadosD from "../components/sportfolio/destacados/OptionD.jsx";
import DestacadosE from "../components/sportfolio/destacados/OptionE.jsx";
import DestacadosF from "../components/sportfolio/destacados/OptionF.jsx";
import DestacadosG from "../components/sportfolio/destacados/OptionG.jsx";
import DestacadosSwitcher from "../components/sportfolio/destacados/DestacadosSwitcher.jsx";
import Partners from "../components/sportfolio/partners/OptionC";
import Servicio from "../components/sportfolio/servicio/OptionA";
import MasProyectos from "../components/sportfolio/mas-proyectos/OptionB";
import Planes from "../components/sportfolio/planes/OptionC";
import Contacto from "../components/sportfolio/contacto/OptionB";
import Footer from "../components/comunes/Footer";
import { BRAND, displayName } from "../config/brand";

const Sportfolio = () => {
  // Hero oficial: Sello. Con ?hero=<id> se ven las plantillas guardadas.
  const heroVariant = useHeroVariant();
  // Destacados oficial: D (Abanico). Con ?destacados=e | f | g se comparan las propuestas.
  const destacadosVariant = useQueryVariant("destacados");
  const Destacados = { e: DestacadosE, f: DestacadosF, g: DestacadosG }[destacadosVariant] ?? DestacadosD;
  return (
    <PageWrapper h1="Landing pages para futbolistas profesionales — SportFolio by Matías Gunsett">
      <SeoHead
        title={`${BRAND.role} | ${displayName()}`}
        description={BRAND.claim}
        path="/sportfolio"
      />
      {esPlantillaHero(heroVariant) ? <HeroPlantilla variant={heroVariant} /> : <Hero />}
      <HeroSwitcher current={heroVariant} />
      <LandingPreview />
      <Destacados />
      <DestacadosSwitcher current={destacadosVariant} />
      <Partners />
      <Servicio />
      <MasProyectos number="04" />
      <Planes number="05" />
      <Contacto number="06" />
      <Footer />
    </PageWrapper>
  );
};

export default Sportfolio;
