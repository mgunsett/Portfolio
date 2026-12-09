import { Box, Flex, Icon, Image, Link, Text, chakra, useColorModeValue } from "@chakra-ui/react";
import { MdCheck } from "react-icons/md";
import SectionDivider from "../../ui/SectionDivider";
import SectionHeader from "../../ui/SectionHeader";
import WhatsAppButton from "../../ui/WhatsAppButton";
import { BRAND } from "../../../config/brand";
import { paginaActual } from "../../../lib/analytics";
import { useVisibilidad } from "../../../hooks/useVisibilidad";
import { useLpTokens } from "../landing-preview/useLpTokens";
import ledHorizontal from "../../../assets/led_horizontal.png";
import { FIRST_TALK, PARTNER_NOTE, PLANES_SUBTITLE } from "./plans";

/**
 * Marco de la sección: mismo id (#planes), divisor y medición de alcance
 * (`ver_planes`) que la original. El encabezado lo arma cada opción.
 */
export const PlanesShell = ({ children, maxW = "6xl", ...rest }) => {
  // Mide alcance: cuánta gente llega a ver los planes, no solo cuánta consulta.
  const refSeccion = useVisibilidad("ver_planes", { pagina: paginaActual() });
  return (
    <Box id="planes" ref={refSeccion} position="relative" overflowX="clip">
      <SectionDivider mt={10} mb={12} />
      <Box as="section" aria-label="Planes" py={{ base: 16, md: 24 }} px={{ base: 6, md: 12, lg: 24 }} {...rest}>
        <Box maxW={maxW} mx="auto">
          {children}
        </Box>
      </Box>
    </Box>
  );
};

/** "05 · Planes" + subtítulo, con el "Primera charla sin costo" a la derecha. */
export const PlanesHeader = ({ number, subtitle = PLANES_SUBTITLE, aside = true, ...props }) => {
  const t = useLpTokens();
  return (
    <Flex
      direction={{ base: "column", md: "row" }}
      align={{ base: "flex-start", md: "flex-end" }}
      justify="space-between"
      gap={6}
      {...props}
    >
      <Box maxW="2xl">
        <SectionHeader number={number} title="Planes" subtitle={subtitle} />
      </Box>
      {aside && <FirstTalk color={t.accent} />}
    </Flex>
  );
};

export const FirstTalk = (props) => (
  <Flex align="center" gap={2.5} flexShrink={0} pb={1} {...props}>
    <Box w="7px" h="7px" borderRadius="full" bg="#3DDC84" boxShadow="0 0 0 4px rgba(61,220,132,0.18)" aria-hidden="true" />
    <Text fontFamily="space" fontSize="xs" fontWeight="600" letterSpacing="0.2em" textTransform="uppercase">
      {FIRST_TALK}
    </Text>
  </Flex>
);

/** Rótulo chico en Space Grotesk. */
export const Eyebrow = ({ children, ...props }) => {
  const t = useLpTokens();
  return (
    <Text fontFamily="space" fontSize="11px" letterSpacing="0.18em" textTransform="uppercase" color={t.muted} {...props}>
      {children}
    </Text>
  );
};

/**
 * Sello "For LED Sports" (planes que se hacen para LED): chip oscuro en los dos modos (el logotipo de LED
 * Sports es blanco y desaparecería sobre el beige).
 */
export const PartnerSeal = (props) => (
  <Link
    href={BRAND.partner.url}
    isExternal
    aria-label={`For ${BRAND.partner.name}`}
    display="inline-flex"
    alignItems="center"
    gap={2.5}
    bg="rgba(11,11,11,0.85)"
    border="1px solid"
    borderColor="rgba(255,255,255,0.14)"
    borderRadius="full"
    pl={3}
    pr={3.5}
    py={1.5}
    transition="border-color 0.25s ease, opacity 0.25s ease"
    _hover={{ textDecoration: "none", borderColor: "green", opacity: 0.9 }}
    _focusVisible={{ outline: "2px solid", outlineColor: "ledOrange", outlineOffset: "2px" }}
    {...props}
  >
    <Text fontFamily="space" fontSize="9px" letterSpacing="0.18em" textTransform="uppercase" color="whiteAlpha.700" whiteSpace="nowrap">
      For
    </Text>
    <Image loading="lazy" decoding="async" src={ledHorizontal} alt={BRAND.partner.name} h={{ base: "16px", md: "18px" }} objectFit="contain" />
  </Link>
);

/** Nota al pie sobre la producción con el partner. */
export const PartnerNote = (props) => (
  <Text textAlign="center" fontSize="sm" fontFamily="space" opacity={0.7} maxW="2xl" mx="auto" lineHeight="1.7" {...props}>
    {PARTNER_NOTE}
  </Text>
);

/** Cinta "Más elegida". */
export const Badge = ({ children, ...props }) => (
  <Text
    as="span"
    display="inline-block"
    bg="yellow"
    color="background"
    borderRadius="full"
    px={3}
    py={1}
    fontFamily="space"
    fontSize="9px"
    fontWeight="bold"
    letterSpacing="0.18em"
    textTransform="uppercase"
    whiteSpace="nowrap"
    {...props}
  >
    {children}
  </Text>
);

/** Check en círculo. */
export const CheckDot = ({ color, size = "18px", ...props }) => (
  <Flex
    align="center"
    justify="center"
    w={size}
    h={size}
    flexShrink={0}
    borderRadius="full"
    border="1px solid"
    borderColor={color}
    color={color}
    aria-hidden="true"
    {...props}
  >
    <Icon as={MdCheck} boxSize="62%" />
  </Flex>
);

/**
 * CTA de un plan: el mismo WhatsApp de la original (origen "planes", plan y
 * mensaje del plan). `solid` para el destacado, contorno para el resto.
 */
export const PlanCta = ({ plan, solid = plan.featured, children = "Consultar →", ...props }) => {
  const t = useLpTokens();
  const ink = useColorModeValue("claro", "beige");
  return (
    <WhatsAppButton
      as={chakra.a}
      origen="planes"
      plan={plan.id}
      mensaje={plan.ctaMessage}
      aria-label={`Consultar por la ${plan.name} por WhatsApp`}
      display="flex"
      alignItems="center"
      justifyContent="center"
      gap={2}
      w="100%"
      minH="48px"
      px={3}
      borderRadius="10px"
      border="1px solid"
      borderColor="green"
      bg={solid ? "green" : "transparent"}
      color={solid ? ink : "inherit"}
      fontFamily="space"
      fontSize="sm"
      fontWeight="bold"
      letterSpacing="0.12em"
      textTransform="uppercase"
      whiteSpace="nowrap"
      transition="background 0.25s ease, color 0.25s ease, filter 0.25s ease, transform 0.16s ease-out"
      _hover={solid ? { filter: "brightness(1.15)" } : { bg: "green", color: ink }}
      _active={{ transform: "scale(0.97)" }}
      _focusVisible={{ outline: "2px solid", outlineColor: t.accent, outlineOffset: "3px" }}
      sx={{ "@media (prefers-reduced-motion: reduce)": { transition: "none", "&:active": { transform: "none" } } }}
      {...props}
    >
      {children}
    </WhatsAppButton>
  );
};
