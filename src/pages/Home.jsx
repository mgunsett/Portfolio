import PageWrapper from "../layouts/PageWrapper";
import SeoHead from "../components/layout/SeoHead";
import HomeHero from "../components/home/hero";
import HomeHeroSwitcher from "../components/home/hero/HomeHeroSwitcher";
import { useHeroVariant, useQueryVariant } from "../hooks/useHeroVariant";
import HomeProfile from "../components/home/perfil";
import PerfilSwitcher from "../components/home/perfil/PerfilSwitcher";
import Habilidades from "../components/home/Habilidades";
import Portfolio from "../components/home/Portfolio";
import Contacto from "../components/comunes/Contacto";
import Footer from "../components/comunes/Footer";
import { BRAND, displayName } from "../config/brand";

/**
 * Página principal: el portfolio personal de Matías como Front-End Developer.
 *
 * Recorrido: quién es, con qué trabaja, qué entregó y cómo contactarlo. La
 * línea de servicio deportiva no vive acá — se nombra como especialidad y se
 * explora entera en /sportfolio, a la que se llega desde el botón del Navbar.
 */
const Home = () => {
  // Hero oficial: C · Scroll. Con ?hero=c|original|a|b se comparan las opciones.
  const heroVariant = useHeroVariant();
  // Perfil oficial: original. Con ?perfil=a|b|c|d|e|original se comparan las opciones.
  const perfilVariant = useQueryVariant("perfil");

  return (
    <PageWrapper h1="Matías Gunsett — Desarrollador Front-End React: landing pages y aplicaciones web a medida">
      <SeoHead
        title={`${displayName()} | ${BRAND.roleSecondary}`}
        description={BRAND.claimDev}
        path="/"
      />
      <HomeHero variant={heroVariant} />
      <HomeHeroSwitcher current={heroVariant} />
      <HomeProfile variant={perfilVariant} number="01" />
      <PerfilSwitcher current={perfilVariant} stacked={Boolean(heroVariant)} />
      <Habilidades number="02" />
      <Portfolio number="03" />
      <Contacto variant="portfolio" number="04" />
      <Footer />
    </PageWrapper>
  );
};

export default Home;
