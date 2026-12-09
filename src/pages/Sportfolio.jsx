import PageWrapper from "../layouts/PageWrapper";
import SeoHead from "../components/layout/SeoHead";
import Hero from "../components/sportfolio/Hero";
import HeroSwitcher from "../components/sportfolio/HeroSwitcher";
import HeroPlantilla, { esPlantillaHero } from "../plantillas/hero";
import { useHeroVariant } from "../hooks/useHeroVariant";
import LandingPreview from "../components/sportfolio/LandingPreview";
import Destacados from "../components/sportfolio/destacados/OptionD";
import Partners from "../components/sportfolio/partners/OptionC";
import Servicio from "../components/sportfolio/servicio/OptionA";
import MasProyectos from "../components/sportfolio/mas-proyectos/OptionB";
import Planes from "../components/sportfolio/planes/OptionC";
import Contacto from "../components/sportfolio/contacto/OptionB";
import Footer from "../components/comunes/Footer";
import { BRAND, displayName } from "../config/brand";

/**
 * Sportfolio: la línea de servicio de landings para futbolistas.
 *
 * Es una página del portfolio, pero se entra y se recorre como si fuera un
 * sitio propio. Orden pensado para convertir: primero qué es el producto,
 * después la prueba (los casos destacados), para quién se hace el trabajo
 * (LED Sports) y recién ahí el proceso. "Más proyectos" suma el volumen de
 * trabajo entregado y los planes van últimos, pegados al contacto.
 *
 * Diseños elegidos en el rediseño: 01 Vitrina, 02 Destacados D · Abanico,
 * Partners C · Credencial, 03 Desarrollo A · En obra, 04 Más proyectos
 * B · Mural, 05 Planes C · Mostrador, 06 Contacto B · Fichaje y el footer
 * original retocado. Las opciones descartadas están en el repo
 * mgunsett/plantillas_skills (modelos/10 a 17).
 */
const Sportfolio = () => {
  // Hero oficial: Sello. Con ?hero=<id> se ven las plantillas guardadas.
  const heroVariant = useHeroVariant();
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
