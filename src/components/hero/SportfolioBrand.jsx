import { Box, Button, Flex, Image, Link, Text } from "@chakra-ui/react";
import { ArrowForwardIcon } from "@chakra-ui/icons";
import { motion } from "framer-motion";
import { BRAND, whatsappLink } from "../../config/brand";
import { trackWhatsApp } from "../../lib/analytics";
import { scrollToSection } from "../../utils/scrollToSection";
import sportfolioLogo from "../../assets/sportfolio_web_logo.webp";
import ledLogo from "../../assets/led_horizontal.webp";

/**
 * Piezas de marca del hero de Sportfolio: logo "Sportfolio Web", la firma
 * "for LED Sports" (todo Sportfolio se hace para LED Sports) y los CTAs.
 * Las usan el hero oficial (Sello) y las plantillas de src/plantillas/hero.
 */

const MotionImg = motion.img;

/**
 * Logo "Sportfolio Web". Entra con un barrido de pincel (clip-path de izquierda
 * a derecha), como si se pintara. En modo claro se oscurece: el original es
 * crema + blanco y se perdería sobre el beige.
 */
export const SportfolioLogo = ({ dark, maxW, tilt = 0, delay = 0.15, center }) => (
  <Box maxW={maxW} w="100%" mx={center ? "auto" : 0} style={{ rotate: `${tilt}deg` }}>
    <MotionImg
      src={sportfolioLogo}
      alt="Sportfolio Web"
      width={1942}
      height={397}
      fetchPriority="high"
      initial={{ clipPath: "inset(0 100% 0 0)", opacity: 0.4 }}
      animate={{ clipPath: "inset(0 0% 0 0)", opacity: 1 }}
      transition={{ duration: 1.1, delay, ease: [0.65, 0, 0.35, 1] }}
      style={{
        width: "100%",
        height: "auto",
        display: "block",
        filter: dark
          ? "drop-shadow(0 6px 28px rgba(0,0,0,0.65))"
          : "brightness(0.18) drop-shadow(0 4px 18px rgba(245,240,230,0.9))",
      }}
    />
  </Box>
);

/** Logo de LED Sports, con fondo blanco/naranja: en claro se le baja el blanco. */
export const LedMark = ({ h, dark }) => (
  <Image
    src={ledLogo}
    alt="LED Sports"
    h={h}
    w="auto"
    filter={dark ? "none" : "invert(0.85) hue-rotate(180deg) saturate(2.2)"}
  />
);

/** "for LED Sports": tres tratamientos, uno por diseño. */
export const ForLed = ({ style = "line", dark, center }) => {
  const muted = dark ? "rgba(248,246,241,0.7)" : "rgba(11,11,11,0.7)";

  if (style === "pill") {
    return (
      <Flex
        align="center"
        gap={3}
        px={4}
        py={2}
        borderRadius="full"
        border="1px solid"
        borderColor={dark ? "rgba(232,213,163,0.35)" : "rgba(45,90,71,0.35)"}
        bg={dark ? "rgba(17,17,17,0.55)" : "rgba(248,246,241,0.7)"}
        sx={{ backdropFilter: "blur(8px)" }}
        w="fit-content"
        mx={center ? "auto" : 0}
      >
        <Text fontFamily="space" fontSize="xs" letterSpacing="0.3em" textTransform="uppercase" color={muted}>
          for
        </Text>
        <LedMark h={{ base: "16px", md: "18px" }} dark={dark} />
        <Box w="1px" h="14px" bg={muted} opacity={0.5} display={{ base: "none", md: "block" }} />
        <Text fontFamily="space" fontSize="10px" letterSpacing="0.18em" textTransform="uppercase" color={muted} display={{ base: "none", md: "block" }}>
          {BRAND.partner.role}
        </Text>
      </Flex>
    );
  }

  if (style === "stamp") {
    return (
      <Flex align="center" gap={3} justify={center ? "center" : "flex-end"}>
        <Text fontFamily="space" fontStyle="italic" fontSize={{ base: "md", md: "lg" }} color={muted}>
          for
        </Text>
        <LedMark h={{ base: "20px", md: "26px" }} dark={dark} />
      </Flex>
    );
  }

  // "line"
  return (
    <Flex align="center" gap={3} justify={center ? "center" : "flex-start"}>
      <Box w={{ base: "20px", md: "40px" }} h="1px" bg={dark ? "yellow" : "green"} />
      <Text fontFamily="space" fontSize="sm" letterSpacing="0.3em" textTransform="uppercase" color={muted}>
        for
      </Text>
      <LedMark h={{ base: "18px", md: "22px" }} dark={dark} />
    </Flex>
  );
};

/** Botón principal a WhatsApp (diseño 2). */
export const WhatsAppCta = ({ full, label = "Quiero mi web" }) => (
  <Button
    as="a"
    href={whatsappLink()}
    target="_blank"
    rel="noopener noreferrer"
    onClick={() => trackWhatsApp({ origen: "hero" })}
    size="lg"
    h={{ base: 14, md: 12 }}
    px={8}
    w={full ? "100%" : "auto"}
    borderRadius="xl"
    bg="green"
    color="beige"
    rightIcon={<ArrowForwardIcon />}
    boxShadow="0 10px 30px -10px rgba(45,90,71,0.7)"
    _hover={{ opacity: 0.92, transform: "translateY(-2px)" }}
    transition="all 0.2s ease"
  >
    {label}
  </Button>
);

export const TextLink = ({ children, onClick, dark }) => (
  <Link
    as="button"
    onClick={onClick}
    display="inline-flex"
    alignItems="center"
    gap={2}
    fontWeight="semibold"
    color={dark ? "yellow" : "green"}
    borderBottom="1px solid"
    borderColor="currentColor"
    pb={0.5}
    _hover={{ textDecoration: "none", gap: 3 }}
    transition="gap 0.2s ease"
  >
    {children} <ArrowForwardIcon />
  </Link>
);

/** CTA segmentado (diseño 3): un solo bloque con las dos acciones. */
export const SplitCta = ({ full }) => (
  <Flex
    w={full ? "100%" : "fit-content"}
    borderRadius="xl"
    overflow="hidden"
    boxShadow="0 14px 34px -14px rgba(0,0,0,0.8)"
    border="1px solid"
    borderColor="whiteAlpha.200"
  >
    <Button
      flex={1}
      h={{ base: 14, md: 12 }}
      px={7}
      borderRadius={0}
      bg="green"
      color="beige"
      _hover={{ opacity: 0.9 }}
      onClick={() => scrollToSection("casos")}
    >
      Ver destacados
    </Button>
    <Button
      flex={1}
      h={{ base: 14, md: 12 }}
      px={7}
      borderRadius={0}
      bg="yellow"
      color="black"
      _hover={{ opacity: 0.9 }}
      onClick={() => scrollToSection("planes")}
    >
      Ver planes
    </Button>
  </Flex>
);

export const Stat = ({ value, label, dark }) => (
  <Box>
    <Text fontFamily="space" fontWeight="bold" fontSize={{ base: "2xl", md: "3xl" }} lineHeight="1" color={dark ? "yellow" : "green"}>
      {value}
    </Text>
    <Text fontSize="10px" letterSpacing="0.2em" textTransform="uppercase" opacity={0.65} mt={1}>
      {label}
    </Text>
  </Box>
);
