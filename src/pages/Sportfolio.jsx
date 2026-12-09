import PageWrapper from "../layouts/PageWrapper";
import SeoHead from "../components/layout/SeoHead";
import Hero from "../components/sportfolio/Hero";
import HeroJerseys from "../components/sportfolio/HeroJerseys";
import HeroLogo from "../components/sportfolio/HeroLogo";
import HeroSwitcher from "../components/sportfolio/HeroSwitcher";
import { useHeroVariant } from "../hooks/useHeroVariant";
import LandingPreview from "../components/sportfolio/LandingPreview";
import PlayersShowcase from "../components/sportfolio/PlayersShowcase";
import Partners from "../components/sportfolio/Partners";
import ServiceOffer from "../components/sportfolio/ServiceOffer";
import MoreProjects from "../components/sportfolio/MoreProjects";
import Plans from "../components/sportfolio/Plans";
import Contacto from "../components/comunes/Contacto";
import Footer from "../components/comunes/Footer";
import { BRAND, displayName } from "../config/brand";

/**
 * Sportfolio: la línea de servicio de landings para futbolistas.
 *
 * Es una página del portfolio, pero se entra y se recorre como si fuera un
 * sitio propio. Orden pensado para convertir: primero qué es el producto,
 * después la prueba (los casos destacados), la credibilidad prestada del
 * partner y recién ahí el proceso. "Más proyectos" suma el volumen de trabajo
 * entregado —el argumento de que esto no es un caso aislado— y los planes van
 * últimos, pegados al contacto: cuando el visitante llega ahí ya no le queda
 * nada por entender, solo elegir alcance.
 */
const Sportfolio = () => {
  const heroVariant = useHeroVariant();
  return (
    <PageWrapper h1="Landing pages para futbolistas profesionales — SportFolio by Matías Gunsett">
      <SeoHead
        title={`${BRAND.role} | ${displayName()}`}
        description={BRAND.claim}
        path="/sportfolio"
      />
      {heroVariant === "a" || heroVariant === "b" ? (
        <HeroJerseys variant={heroVariant} />
      ) : ["1", "2", "3"].includes(heroVariant) ? (
        <HeroLogo variant={heroVariant} />
      ) : (
        <Hero />
      )}
      <HeroSwitcher current={heroVariant} />
      <LandingPreview />
      <PlayersShowcase />
      <Partners />
      <ServiceOffer />
      <MoreProjects number="04" />
      <Plans number="05" />
      <Contacto variant="sportfolio" number="06" />
      <Footer />
    </PageWrapper>
  );
};

export default Sportfolio;
