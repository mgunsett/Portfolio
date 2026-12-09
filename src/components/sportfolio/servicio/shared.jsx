import { Box, chakra } from "@chakra-ui/react";
import SectionDivider from "../../ui/SectionDivider";
import { useLpTokens } from "../landing-preview/useLpTokens";
import { scrollToSection } from "../../../utils/scrollToSection";

const PlainButton = chakra("button");

/**
 * Marco de la sección: mismo id (#servicio) y divisor que la original. El
 * encabezado "03 · Desarrollo" lo arma cada opción, porque cambia de lugar.
 */
export const ServicioShell = ({ children, py = { base: 16, md:2 }, maxW = "6xl", ...rest }) => (
  <Box id="servicio" position="relative" overflowX="clip">
    <SectionDivider mt={10} mb={28} />
    <Box as="section" py={py} px={{ base: 6, md: 12, lg: 24 }} {...rest}>
      <Box maxW={maxW} mx="auto">
        {children}
      </Box>
    </Box>
  </Box>
);

/**
 * "Ver planes →": encadena con la sección que sigue. El visitante que llegó
 * hasta acá todavía no eligió alcance; los planes son el paso natural.
 */
export const PlansButton = ({ children = "Ver planes →", ...props }) => {
  const t = useLpTokens();
  return (
    <PlainButton
      type="button"
      onClick={() => scrollToSection("planes")}
      display="inline-flex"
      alignItems="center"
      gap={2}
      minH="44px"
      fontFamily="space"
      fontSize="sm"
      fontWeight="bold"
      letterSpacing="0.12em"
      textTransform="uppercase"
      border="1px solid"
      borderColor={t.accent}
      borderRadius="md"
      px={4}
      color={t.accent}
      transition="opacity 0.2s ease, transform 0.2s cubic-bezier(0.23, 1, 0.32, 1)"
      _hover={{ opacity: 0.8 , transform: "scale(0.98)" , boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
      _active={{ transform: "scale(0.97)" }}
      _focusVisible={{ outline: "2px solid", outlineColor: t.accent, outlineOffset: "4px", borderRadius: "md" }}
      {...props}
    >
      {children}
    </PlainButton>
  );
};

/** Globo de diálogo del avatar (mismo dibujo que el de Abanico). */
export const Bubble = ({ children, tail = "left", ...props }) => (
  <Box
    position="relative"
    bg="beige"
    color="background"
    fontFamily="space"
    fontWeight="bold"
    fontSize={{ base: "xs", lg: "sm" }}
    lineHeight="1.35"
    px={{ base: 3, lg: 4 }}
    py={{ base: 2, lg: 2.5 }}
    borderRadius="xl"
    boxShadow="0 10px 30px rgba(0,0,0,0.3)"
    _before={{
      content: '""',
      position: "absolute",
      left: tail === "left" ? "-6px" : tail === "bottom" ? "28px" : "auto",
      right: tail === "right" ? "-6px" : "auto",
      bottom: tail === "bottom" ? "-6px" : "10px",
      w: "12px",
      h: "12px",
      bg: "beige",
      transform: "rotate(45deg)",
      borderRadius: "2px",
    }}
    {...props}
  >
    {children}
  </Box>
);
