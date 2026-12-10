import { Box, chakra } from "@chakra-ui/react";
import SectionDivider from "../../ui/SectionDivider";
import { BRAND } from "../../../config/brand";
import { trackSocial } from "../../../lib/analytics";

/**
 * Marco de la sección: mismo id (#contacto, lo usan el navbar y
 * scrollToSection) y el mismo divisor que la original.
 */
export const ContactoShell = ({ children, maxW = "6xl", py = { base: 14, md: 24 }, ...rest }) => (
  <Box id="contacto" position="relative" mb={10} overflowX="clip">
    <SectionDivider mt={{ base: 4, md: 10 }} />
    <Box as="section" aria-label="Contacto" py={py} px={{ base: 6, md: 12, lg: 24 }} mt={{ base: 4, md: 12 }} {...rest}>
      <Box maxW={maxW} mx="auto">
        {children}
      </Box>
    </Box>
  </Box>
);

const A = chakra("a");

/** Instagram de Sportfolio (no el personal), con el evento de redes. */
export const InstagramLink = ({ onClick, children, ...props }) => (
  <A
    href={BRAND.social.instagramService}
    target="_blank"
    rel="noopener noreferrer"
    onClick={(e) => {
      trackSocial({ red: "instagram", origen: "contacto" });
      onClick?.(e);
    }}
    {...props}
  >
    {children}
  </A>
);

/** LinkedIn con el mismo evento que la original (red "linkedin", origen "contacto"). */
export const LinkedInLink = ({ onClick, children, ...props }) => (
  <A
    href={BRAND.social.linkedin}
    target="_blank"
    rel="noopener noreferrer"
    onClick={(e) => {
      trackSocial({ red: "linkedin", origen: "contacto" });
      onClick?.(e);
    }}
    {...props}
  >
    {children}
  </A>
);
