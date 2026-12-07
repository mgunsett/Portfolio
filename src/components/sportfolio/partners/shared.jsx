import { Box, Link, Text, VisuallyHidden } from "@chakra-ui/react";
import { useLpTokens } from "../landing-preview/useLpTokens";
import { PARTNER, domainOf } from "./alliance";

/** Flecha "sale del sitio" (↗), en línea con el texto. */
export const ExternalArrow = (props) => (
  <Box as="svg" viewBox="0 0 16 16" w="0.9em" h="0.9em" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" {...props}>
    <path d="M5 11 11 5M6 5h5v5" />
  </Box>
);

/** Rótulo chico en Space Grotesk, el mismo tono que usan las otras secciones. */
export const Eyebrow = ({ children, ...props }) => {
  const t = useLpTokens();
  return (
    <Text fontFamily="space" fontSize="xs" letterSpacing="0.22em" textTransform="uppercase" color={t.muted} {...props}>
      {children}
    </Text>
  );
};

/**
 * Link real al sitio de LED Sports. `variant="solid"` es el botón principal;
 * `variant="ghost"` muestra el dominio como texto subrayado.
 */
export const PartnerLink = ({ variant = "solid", children, ...props }) => {
  const t = useLpTokens();
  const solid = variant === "solid";
  return (
    <Link
      href={PARTNER.url}
      target="_blank"
      rel="noopener noreferrer"
      display="inline-flex"
      alignItems="center"
      gap={2}
      minH="44px"
      px={solid ? 6 : 0}
      borderRadius="full"
      fontFamily="space"
      fontWeight={solid ? "600" : "500"}
      fontSize="sm"
      bg={solid ? "ledOrange" : "transparent"}
      color={solid ? "black" : t.accent}
      transition="transform 0.25s ease, background-color 0.25s ease, color 0.25s ease"
      _hover={{ textDecoration: solid ? "none" : "underline", transform: solid ? "translateY(-2px)" : "none" }}
      _focusVisible={{ outline: "2px solid", outlineColor: t.accent, outlineOffset: "3px" }}
      {...props}
    >
      {children ?? (solid ? `Conocé ${PARTNER.name}` : domainOf(PARTNER.url))}
      <ExternalArrow />
      <VisuallyHidden>(se abre en una pestaña nueva)</VisuallyHidden>
    </Link>
  );
};
