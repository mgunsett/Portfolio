import { Image, chakra } from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";
import { BsFillThreadsFill } from "react-icons/bs";
import { FaGithub, FaInstagram } from "react-icons/fa";
import ledHorizontal from "../../../assets/led_horizontal.png";
import { BRAND } from "../../../config/brand";
import { scrollToSection } from "../../../utils/scrollToSection";
import { trackSocial } from "../../../lib/analytics";
import { PARTNER_ALT } from "./constants";

const A = chakra("a");
const RLink = chakra(RouterLink);

/** Ancla a una sección de la página: mismo href y mismo scroll suave que el original. */
export const NavAnchor = ({ id, children, onClick, ...props }) => (
  <A
    href={`#${id}`}
    onClick={(e) => {
      e.preventDefault();
      scrollToSection(id);
      onClick?.(e);
    }}
    {...props}
  >
    {children}
  </A>
);

/** Salto a la otra página del sitio (Sportfolio → Portfolio). */
export const SwitchLink = ({ to, children, ...props }) => (
  <RLink to={to} {...props}>
    {children}
  </RLink>
);

/** Red social externa con el mismo evento que el original: trackSocial({ red, origen: "footer" }). */
export const SocialLink = ({ red, href, children, onClick, ...props }) => (
  <A
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    onClick={(e) => {
      trackSocial({ red, origen: "footer" });
      onClick?.(e);
    }}
    {...props}
  >
    {children}
  </A>
);

const ICONS = { instagram: FaInstagram, threads: BsFillThreadsFill, github: FaGithub };

/** Ícono monocromo de la red (hereda el color del texto). */
export const SocialIcon = ({ red, size = 20 }) => {
  const Comp = ICONS[red];
  return <Comp size={size} aria-hidden="true" focusable="false" />;
};

/**
 * Link al partner (LED Sports) con su logo. Sin partner configurado no se muestra.
 * El logo tiene "SPORTS" en blanco: en modo claro va sobre una placa oscura
 * (`onLight`) para que se lea entero.
 */
export const PartnerLink = ({ h = "25px", onLight = false, children, ...props }) => {
  if (!BRAND.partner?.name) return null;
  const plate = onLight ? { bg: "background", px: 3, py: 2, borderRadius: "md" } : {};
  return (
    <A href={BRAND.partner.url} target="_blank" rel="noopener noreferrer" display="inline-flex" alignItems="center" {...plate} {...props}>
      {children ?? (
        <Image loading="lazy" decoding="async" src={ledHorizontal} alt={PARTNER_ALT} h={h} w="auto" objectFit="contain" />
      )}
    </A>
  );
};
