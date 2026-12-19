import PageWrapper from "../layouts/PageWrapper";
import SeoHead from "../components/layout/SeoHead";
// Rutas explícitas con extensión: en Windows (sin distinción de mayúsculas) no conviene
// depender de la resolución de carpetas.
import HomeHero from "../components/home/hero/HeroPortfolioC.jsx";
import HomeProfile from "../components/home/perfil/ProfessionalProfileD.jsx";
import HomeHabilidades from "../components/home/habilidades/HabilidadesD.jsx";
import HomeProyectos from "../components/home/proyectos-variantes/ProyectosB.jsx";
import HomeContacto from "../components/home/contacto-variantes/ContactoB.jsx";
import Footer from "../components/comunes/Footer";
import DeferRender from "../components/ui/DeferRender";

/**
 * Página principal: el portfolio personal de Matías como Front-End Developer.
 *
 * Recorrido: quién es, con qué trabaja, qué entregó y cómo contactarlo. La
 * línea de servicio deportiva no vive acá — se nombra como especialidad y se
 * explora entera en /sportfolio, a la que se llega desde el botón del Navbar.
 *
 * Secciones elegidas: Hero C · Scroll, Perfil D · Terminal, Habilidades D · Import,
 * Proyectos B · Índice y Contacto B · Cierre. Las opciones descartadas están en
 * mgunsett/plantillas_skills (modelos 18 a 23).
 */
const Home = () => (
  <PageWrapper h1="Matías Gunsett — Desarrollador Front-End React: landing pages y aplicaciones web a medida">
    <SeoHead path="/" />
    <HomeHero />
    {/* Lo que está debajo del hero se monta después del primer pintado. */}
    <DeferRender>
      <HomeProfile number="01" />
      <HomeHabilidades number="02" />
      <HomeProyectos number="03" />
      <HomeContacto number="04" />
      <Footer />
    </DeferRender>
  </PageWrapper>
);

export default Home;
