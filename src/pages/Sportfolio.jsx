import PageWrapper from "../layouts/PageWrapper";
import SeoHead from "../components/layout/SeoHead";
import Hero from "../components/sportfolio/Hero";
import HeroJerseys from "../components/sportfolio/HeroJerseys";
import HeroSwitcher from "../components/sportfolio/HeroSwitcher";
import { useHeroVariant } from "../hooks/useHeroVariant";
import LandingPreview from "../components/sportfolio/LandingPreview";
import LandingPreviewA from "../components/sportfolio/landing-preview/OptionA";
import LandingPreviewB from "../components/sportfolio/landing-preview/OptionB";
import LandingPreviewC from "../components/sportfolio/landing-preview/OptionC";
import LandingPreviewD from "../components/sportfolio/landing-preview/OptionD";
import VariantSwitcher from "../components/sportfolio/VariantSwitcher";
import { useHasParam, useSectionVariant } from "../hooks/useSectionVariant";
import PlayersShowcase from "../components/sportfolio/PlayersShowcase";
import DestacadosA from "../components/sportfolio/destacados/OptionA";
import DestacadosB from "../components/sportfolio/destacados/OptionB";
import DestacadosC from "../components/sportfolio/destacados/OptionC";
import DestacadosD from "../components/sportfolio/destacados/OptionD";
import DestacadosE from "../components/sportfolio/destacados/OptionE";
import Partners from "../components/sportfolio/Partners";
import PartnersA from "../components/sportfolio/partners/OptionA";
import PartnersB from "../components/sportfolio/partners/OptionB";
import PartnersC from "../components/sportfolio/partners/OptionC";
import ServiceOffer from "../components/sportfolio/ServiceOffer";
import ServicioA from "../components/sportfolio/servicio/OptionA";
import ServicioB from "../components/sportfolio/servicio/OptionB";
import ServicioC from "../components/sportfolio/servicio/OptionC";
import MoreProjects from "../components/sportfolio/MoreProjects";
import MasProyectosA from "../components/sportfolio/mas-proyectos/OptionA";
import MasProyectosB from "../components/sportfolio/mas-proyectos/OptionB";
import MasProyectosC from "../components/sportfolio/mas-proyectos/OptionC";
import Plans from "../components/sportfolio/Plans";
import PlanesA from "../components/sportfolio/planes/OptionA";
import PlanesB from "../components/sportfolio/planes/OptionB";
import PlanesC from "../components/sportfolio/planes/OptionC";
import Contacto from "../components/comunes/Contacto";
import ContactoA from "../components/sportfolio/contacto/OptionA";
import ContactoB from "../components/sportfolio/contacto/OptionB";
import ContactoC from "../components/sportfolio/contacto/OptionC";
import Footer from "../components/comunes/Footer";
import FooterA from "../components/sportfolio/footer/OptionA";
import FooterB from "../components/sportfolio/footer/OptionB";
import FooterC from "../components/sportfolio/footer/OptionC";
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
/** Opciones de la sección 01 (comparador temporal: ?preview=original|a|b|c|d (original = Vitrina publicada)). */
const LANDING_PREVIEWS = { original: LandingPreview, a: LandingPreviewA, b: LandingPreviewB, c: LandingPreviewC, d: LandingPreviewD };

/** Opciones de "Destacados" (comparador temporal: ?destacados=original|a|b|c|d|e). */
const DESTACADOS = { original: PlayersShowcase, a: DestacadosA, b: DestacadosB, c: DestacadosC, d: DestacadosD, e: DestacadosE };

/** Opciones de "Partners" (comparador temporal: ?partners=original|a|b|c). */
const PARTNERS = { original: Partners, a: PartnersA, b: PartnersB, c: PartnersC };

/** Opciones de "03 · Desarrollo" (comparador temporal: ?servicio=original|a|b|c). */
const SERVICIO = { original: ServiceOffer, a: ServicioA, b: ServicioB, c: ServicioC };

/** Opciones de "04 · Más proyectos" (comparador temporal: ?proyectos=original|a|b|c). */
const MAS_PROYECTOS = { original: MoreProjects, a: MasProyectosA, b: MasProyectosB, c: MasProyectosC };

/** Opciones de "05 · Planes" (comparador temporal: ?planes=original|a|b|c). */
const PLANES = { original: Plans, a: PlanesA, b: PlanesB, c: PlanesC };

/** La original es compartida con el Home: acá siempre con su variante sportfolio. */
const ContactoOriginal = (props) => <Contacto variant="sportfolio" {...props} />;

/** Opciones de "06 · Contacto" (comparador temporal: ?contacto=original|a|b|c). */
const CONTACTO = { original: ContactoOriginal, a: ContactoA, b: ContactoB, c: ContactoC };

/** Opciones del footer, solo en Sportfolio (comparador temporal: ?footer=original|a|b|c). El Home sigue con el original. */
const FOOTERS = { original: Footer, a: FooterA, b: FooterB, c: FooterC };

const Sportfolio = () => {
  const heroVariant = useHeroVariant();
  const previewVariant = useSectionVariant("preview", ["a", "b", "c", "d"]);
  const comparingPreview = useHasParam("preview");
  const Preview = LANDING_PREVIEWS[previewVariant];
  const destacadosVariant = useSectionVariant("destacados", ["a", "b", "c", "d", "e"]);
  const comparingDestacados = useHasParam("destacados");
  // Elegida: D · Abanico. Sin parámetro se ve D; "?destacados=original" muestra la anterior.
  const Destacados = comparingDestacados ? DESTACADOS[destacadosVariant] : DestacadosD;
  const partnersVariant = useSectionVariant("partners", ["a", "b", "c"]);
  const comparingPartners = useHasParam("partners");
  // Elegida: C · Credencial. Sin parámetro se ve C; "?partners=original" muestra la anterior.
  const PartnersSection = comparingPartners ? PARTNERS[partnersVariant] : PartnersC;
  const servicioVariant = useSectionVariant("servicio", ["a", "b", "c"]);
  const comparingServicio = useHasParam("servicio");
  // Elegida: A · En obra. Sin parámetro se ve A; "?servicio=original" muestra la anterior.
  const ServicioSection = comparingServicio ? SERVICIO[servicioVariant] : ServicioA;
  const proyectosVariant = useSectionVariant("proyectos", ["a", "b", "c"]);
  const comparingProyectos = useHasParam("proyectos");
  // Elegida: B · Mural. Sin parámetro se ve B; "?proyectos=original" muestra la anterior.
  const MasProyectosSection = comparingProyectos ? MAS_PROYECTOS[proyectosVariant] : MasProyectosB;
  const planesVariant = useSectionVariant("planes", ["a", "b", "c"]);
  const comparingPlanes = useHasParam("planes");
  // Elegida: C · Mostrador. Sin parámetro se ve C; "?planes=original" muestra la anterior.
  const PlanesSection = comparingPlanes ? PLANES[planesVariant] : PlanesC;
  const contactoVariant = useSectionVariant("contacto", ["a", "b", "c"]);
  const comparingContacto = useHasParam("contacto");
  // Elegida: B · Fichaje. Sin parámetro se ve B; "?contacto=original" muestra la anterior.
  const ContactoSection = comparingContacto ? CONTACTO[contactoVariant] : ContactoB;
  const footerVariant = useSectionVariant("footer", ["a", "b", "c"]);
  const comparingFooter = useHasParam("footer");
  // Sin parámetro se ve el original (el mismo del Home).
  const FooterSection = FOOTERS[footerVariant];
  return (
    <PageWrapper h1="Landing pages para futbolistas profesionales — SportFolio by Matías Gunsett">
      <SeoHead
        title={`${BRAND.role} | ${displayName()}`}
        description={BRAND.claim}
        path="/sportfolio"
      />
      {heroVariant === "a" || heroVariant === "b" ? <HeroJerseys variant={heroVariant} /> : <Hero />}
      {/* Con ?preview= el comparador combinado (hero + sección 01) ocupa el lugar del HeroSwitcher */}
      {comparingPreview || comparingDestacados || comparingPartners || comparingServicio || comparingProyectos || comparingPlanes || comparingContacto || comparingFooter ? <VariantSwitcher /> : <HeroSwitcher current={heroVariant} />}
      <Preview />
      <Destacados />
      <PartnersSection />
      <ServicioSection />
      <MasProyectosSection number="04" />
      <PlanesSection number="05" />
      <ContactoSection number="06" />
      <FooterSection />
    </PageWrapper>
  );
};

export default Sportfolio;
