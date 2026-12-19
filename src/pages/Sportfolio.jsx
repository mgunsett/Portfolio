import PageWrapper from "../layouts/PageWrapper";
import SeoHead from "../components/layout/SeoHead";
import Hero from "../components/sportfolio/Hero";
import HeroSwitcher from "../components/sportfolio/HeroSwitcher";
import HeroPlantilla, { esPlantillaHero } from "../plantillas/hero";
// Destacados oficial: E · Vitrina (un solo teléfono premium; la pantalla cambia de caso).
import Destacados from "../components/sportfolio/destacados/OptionE.jsx";
import { useHeroVariant } from "../hooks/useHeroVariant";
import LandingPreview from "../components/sportfolio/LandingPreview";
import Partners from "../components/sportfolio/partners/OptionC";
import Servicio from "../components/sportfolio/servicio/OptionA";
import MasProyectos from "../components/sportfolio/mas-proyectos/OptionB";
import Planes from "../components/sportfolio/planes/OptionC";
import Contacto from "../components/sportfolio/contacto/OptionB";
import Footer from "../components/comunes/Footer";
import DeferRender from "../components/ui/DeferRender";

const Sportfolio = () => {
  // Hero oficial: Sello. Con ?hero=<id> se ven las plantillas guardadas.
  const heroVariant = useHeroVariant();
  return (
    <PageWrapper h1="Landing pages para futbolistas profesionales — SportFolio by Matías Gunsett">
      <SeoHead path="/sportfolio" />
      {esPlantillaHero(heroVariant) ? <HeroPlantilla variant={heroVariant} /> : <Hero />}
      <HeroSwitcher current={heroVariant} />
      {/* Lo que está debajo del hero se monta después del primer pintado. */}
      <DeferRender>
        <LandingPreview />
        <Destacados />
        <Partners />
        <Servicio />
        <MasProyectos number="04" />
        <Planes number="05" />
        <Contacto number="06" />
        <Footer />
      </DeferRender>
    </PageWrapper>
  );
};

export default Sportfolio;
