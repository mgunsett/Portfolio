import PageWrapper from "../layouts/PageWrapper";
import SeoHead from "../components/layout/SeoHead";
import HomeHero from "../components/home/hero";
import HomeHeroSwitcher from "../components/home/hero/HomeHeroSwitcher";
import { useHeroVariant, useQueryVariant } from "../hooks/useHeroVariant";
import HomeProfile from "../components/home/perfil";
import PerfilSwitcher from "../components/home/perfil/PerfilSwitcher";
// Ruta explícita a index: en Windows (sin distinción de mayúsculas) "home/habilidades"
// se resolvía al archivo Habilidades.jsx original en vez de a la carpeta de variantes.
import HomeHabilidades from "../components/home/habilidades/index.jsx";
import HabilidadesSwitcher from "../components/home/habilidades/HabilidadesSwitcher";
// Ruta explícita a index.jsx (Windows): la carpeta se llama proyectos-variantes para no chocar con Portfolio.jsx.
import HomeProyectos from "../components/home/proyectos-variantes/index.jsx";
import ProyectosSwitcher from "../components/home/proyectos-variantes/ProyectosSwitcher.jsx";
// Ruta explícita a index.jsx (Windows): carpeta contacto-variantes, para no chocar con comunes/Contacto.jsx.
import HomeContacto from "../components/home/contacto-variantes/index.jsx";
import ContactoSwitcher from "../components/home/contacto-variantes/ContactoSwitcher.jsx";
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
  // Perfil oficial: D · Terminal. Con ?perfil=a|b|c|d|e|original se comparan las opciones.
  const perfilVariant = useQueryVariant("perfil");
  // Habilidades oficial: D · Import. Con ?habilidades=a|b|c|d|e|original se comparan las opciones.
  const habilidadesVariant = useQueryVariant("habilidades");
  // Proyectos oficial: B · Índice. Con ?proyectos=b|original|a|c se comparan las opciones.
  const proyectosVariant = useQueryVariant("proyectos");
  // Contacto: original por ahora. Con ?contacto=a|b|c|original se comparan las opciones.
  const contactoVariant = useQueryVariant("contacto");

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
      <HomeHabilidades variant={habilidadesVariant} number="02" />
      <HabilidadesSwitcher
        current={habilidadesVariant}
        level={Number(Boolean(heroVariant)) + Number(Boolean(perfilVariant))}
      />
      <HomeProyectos variant={proyectosVariant} number="03" />
      <ProyectosSwitcher
        current={proyectosVariant}
        level={Number(Boolean(heroVariant)) + Number(Boolean(perfilVariant)) + Number(Boolean(habilidadesVariant))}
      />
      <HomeContacto variant={contactoVariant} number="04" />
      <ContactoSwitcher
        current={contactoVariant}
        level={
          Number(Boolean(heroVariant)) +
          Number(Boolean(perfilVariant)) +
          Number(Boolean(habilidadesVariant)) +
          Number(Boolean(proyectosVariant))
        }
      />
      <Footer />
    </PageWrapper>
  );
};

export default Home;
