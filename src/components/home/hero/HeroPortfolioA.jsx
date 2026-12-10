import { Box, Flex, Grid, Heading, Image, Text, useColorModeValue } from "@chakra-ui/react";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import { HeroActions } from "../../hero/HeroKit";
import avatarStanding from "../../../assets/mati_avatar.webp";
import {
  ACTIONS, AVATAR_ALT, CLAIM, FIRST_NAME, LAST_NAME, SPECIALTY, SPECIALTY_BRAND, STACK, STATS,
} from "./heroContent";

/**
 * Opción A · "Portada".
 *
 * Hero editorial, como la tapa de una revista: barra de metadatos arriba, el
 * nombre a escala de cabecera y Matías dentro de un arco verde del que se le
 * escapa la cabeza. Debajo, "líneas de tapa" numeradas (rol, especialidad,
 * métricas) y una cinta con el stack que corre al pie.
 *
 * Interacción: las líneas del nombre suben desde una máscara al entrar y cada
 * letra reacciona al hover; el sello circular gira despacio.
 */

const EASE = [0.22, 1, 0.36, 1];
const MotionDiv = motion.div;
const YEAR = new Date().getFullYear();

const useTones = () => ({
  text: useColorModeValue("background", "beige"),
  accent: useColorModeValue("green", "yellow"),
  muted: useColorModeValue("blackAlpha.700", "whiteAlpha.700"),
  rule: useColorModeValue("blackAlpha.300", "whiteAlpha.300"),
});

/** Una línea del nombre: sube desde una máscara y sus letras reaccionan al hover. */
const NameLine = ({ word, color, delay, hoverColor, ...props }) => (
  <Box as="span" display="block" overflow="hidden" pb="0.04em" whiteSpace="nowrap" {...props}>
    <MotionBox
      as="span"
      display="block"
      color={color}
      initial={{ y: "105%" }}
      animate={{ y: "0%" }}
      transition={{ duration: 1, ease: EASE, delay }}
    >
      {[...word].map((letter, i) => (
        <MotionBox
          key={`${letter}-${i}`}
          as="span"
          display="inline-block"
          whileHover={{ y: "-0.06em", color: hoverColor }}
          transition={{ type: "spring", stiffness: 400, damping: 18 }}
          cursor="default"
        >
          {letter}
        </MotionBox>
      ))}
    </MotionBox>
  </Box>
);

/** Sello circular con texto en recorrido (decorativo). */
const Seal = ({ size }) => {
  const reduce = useReducedMotion();
  return (
    <MotionBox
      aria-hidden="true"
      w={size}
      h={size}
      animate={reduce ? undefined : { rotate: 360 }}
      transition={{ duration: 28, ease: "linear", repeat: Infinity }}
    >
      <svg viewBox="0 0 120 120" width="100%" height="100%">
        <defs>
          <path id="hero-a-seal" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
        </defs>
        <text fill="currentColor" fontSize="10" fontFamily="Space Grotesk, sans-serif">
          <textPath href="#hero-a-seal" textLength="286" lengthAdjust="spacing">
            {`${SPECIALTY_BRAND} · ${SPECIALTY} · `.toUpperCase()}
          </textPath>
        </text>
      </svg>
      <Box position="absolute" inset="0" display="grid" placeItems="center" fontSize={{ base: "lg", md: "xl" }}>
        ✦
      </Box>
    </MotionBox>
  );
};

/** Arco verde con el avatar de pie: la cabeza se sale del marco. */
const ArchAvatar = ({ h, seal }) => {
  const sealColor = useColorModeValue("green", "yellow");
  const bg = useColorModeValue("beige", "background");

  return (
    <MotionBox
      position="relative"
      h={h}
      w="100%"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.1, ease: EASE, delay: 0.25 }}
    >
      {/* Arco */}
      <Box
        position="absolute"
        left="50%"
        bottom={0}
        transform="translateX(-50%)"
        w="min(100%, 420px)"
        h="84%"
        borderTopRadius="full"
        bgGradient="linear(to-b, #3A6E58, green 55%)"
        boxShadow="inset 0 0 0 1px rgba(232,213,163,0.25)"
        overflow="hidden"
      >
        {/* Líneas de "papel" para dar textura editorial */}
        <Box
          position="absolute"
          inset={0}
          opacity={0.18}
          bgImage="repeating-linear-gradient(to bottom, transparent 0 22px, rgba(232,213,163,0.6) 22px 23px)"
        />
      </Box>

      {/* Sombra de apoyo */}
      <Box
        position="absolute"
        left="50%"
        bottom="-2%"
        transform="translateX(-50%)"
        w="46%"
        h="6%"
        borderRadius="full"
        bg="blackAlpha.600"
        filter="blur(18px)"
      />

      <Image
        src={avatarStanding}
        alt={AVATAR_ALT}
        position="absolute"
        left="50%"
        bottom="1%"
        transform="translateX(-48%)"
        h="99%"
        w="auto"
        maxW="none"
        fetchPriority="high"
        decoding="async"
        draggable={false}
      />

      {seal && (
        <Box
          position="absolute"
          left={{ base: "0", md: "auto" }}
          right={{ base: "auto", md: "-4%" }}
          bottom={{ base: "6%", md: "10%" }}
          color={sealColor}
          bg={bg}
          borderRadius="full"
          p={1}
          boxShadow="0 10px 30px rgba(0,0,0,0.25)"
        >
          <Box position="relative">
            <Seal size={{ base: "92px", md: "124px" }} />
          </Box>
        </Box>
      )}
    </MotionBox>
  );
};

/** Línea de tapa: número + rótulo + contenido. */
const CoverLine = ({ index, label, children, rule, muted }) => (
  <Box borderTop="1px solid" borderColor={rule} pt={3}>
    <Text fontFamily="space" fontSize="xs" letterSpacing="0.2em" textTransform="uppercase" color={muted} mb={2}>
      {index} — {label}
    </Text>
    {children}
  </Box>
);

const Stats = ({ accent, muted }) => (
  <Grid templateColumns="repeat(3, 1fr)" gap={{ base: 3, md: 6 }}>
    {STATS.map(({ value, label }) => (
      <Box key={label}>
        <Text fontWeight="bold" fontSize={{ base: "3xl", md: "4xl", xl: "5xl" }} lineHeight="1" color={accent}>
          {value}
        </Text>
        <Text fontFamily="space" fontSize={{ base: "2xs", md: "xs" }} textTransform="uppercase" letterSpacing="0.08em" color={muted} mt={1}>
          {label}
        </Text>
      </Box>
    ))}
  </Grid>
);

/** Cinta con el stack que corre al pie del hero. */
const StackTicker = ({ rule, muted }) => {
  const reduce = useReducedMotion();
  const items = [...STACK, ...STACK];
  return (
    <Box aria-hidden="true" borderTop="1px solid" borderBottom="1px solid" borderColor={rule} overflow="hidden" py={3}>
      <MotionDiv
        style={{ display: "flex", width: "max-content" }}
        animate={reduce ? undefined : { x: ["0%", "-50%"] }}
        transition={{ duration: 32, ease: "linear", repeat: Infinity }}
      >
        {items.map((item, i) => (
          <Text
            key={`${item}-${i}`}
            as="span"
            fontFamily="space"
            fontSize={{ base: "xs", md: "sm" }}
            letterSpacing="0.25em"
            textTransform="uppercase"
            color={muted}
            px={{ base: 4, md: 6 }}
            whiteSpace="nowrap"
          >
            {item} <Box as="span" ml={{ base: 4, md: 6 }}>✦</Box>
          </Text>
        ))}
      </MotionDiv>
    </Box>
  );
};

const fadeUp = (delay) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, ease: EASE, delay },
});

const HeroPortfolioA = () => {
  const { text, accent, muted, rule } = useTones();
  const hoverAccent = useColorModeValue("#2D5A47", "#E8D5A3");
  const hoverText = useColorModeValue("#0B0B0B", "#F8F6F1");

  return (
    <MotionConfig reducedMotion="user">
      <Box
        id="home"
        position="relative"
        minH="100svh"
        pt={{ base: 24, md: 28 }}
        pb={{ base: 8, md: 6 }}
        display="flex"
        flexDirection="column"
        overflow="hidden"
        color={text}
      >
        <Box w="100%" maxW="1320px" mx="auto" px={{ base: 6, md: 10, xl: 14 }} flex="1" display="flex" flexDirection="column">
          {/* Barra de metadatos */}
          <MotionBox {...fadeUp(0)}>
            <Flex
              justify="space-between"
              align="center"
              borderBottom="1px solid"
              borderColor={rule}
              pb={3}
              fontFamily="space"
              fontSize={{ base: "2xs", md: "xs" }}
              letterSpacing="0.22em"
              textTransform="uppercase"
              color={muted}
            >
              <Text>Nº 01 — Portfolio</Text>
              <Text display={{ base: "none", md: "block" }}>{CLAIM}</Text>
              <Text>Edición {YEAR}</Text>
            </Flex>
          </MotionBox>

          <Grid
            templateColumns={{ base: "1fr", md: "minmax(0, 1.9fr) minmax(0, 1fr)" }}
            columnGap={{ md: 10, xl: 16 }}
            rowGap={{ base: 6, md: 0 }}
            flex="1"
            alignItems="stretch"
            pt={{ base: 5, md: 6 }}
          >
            {/* Columna de texto */}
            <Flex direction="column" justify="center" gap={{ base: 6, md: 7, xl: 9 }} minW={0}>
              <Heading
                as="p"
                fontSize={{ base: "15.5vw", md: "8.2vw", xl: "min(8.8vw, 8.2rem)" }}
                lineHeight="0.9"
                letterSpacing="-0.03em"
                fontWeight="bold"
              >
                <NameLine word={FIRST_NAME} color={text} hoverColor={hoverAccent} delay={0.1} />
                <NameLine word={LAST_NAME} color={accent} hoverColor={hoverText} delay={0.22} />
              </Heading>

              {/* Avatar mobile: entre el nombre y las líneas de tapa */}
              <Box display={{ base: "block", md: "none" }} mt={-2}>
                <ArchAvatar h="360px" seal />
              </Box>

              <MotionBox {...fadeUp(0.45)}>
                <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={{ base: 5, md: 8 }}>
                  <CoverLine index="01" label="Rol" rule={rule} muted={muted}>
                    <Text fontSize={{ base: "xl", md: "xl", xl: "2xl" }} fontWeight="bold" lineHeight="1.15">
                      {CLAIM}
                    </Text>
                  </CoverLine>
                  <CoverLine index="02" label="Especialidad" rule={rule} muted={muted}>
                    <Text fontSize={{ base: "xl", md: "xl", xl: "2xl" }} fontWeight="bold" lineHeight="1.15">
                      {SPECIALTY}{" "}
                      <Box as="span" color={accent}>/ {SPECIALTY_BRAND}</Box>
                    </Text>
                  </CoverLine>
                </Grid>
              </MotionBox>

              <MotionBox {...fadeUp(0.55)}>
                <CoverLine index="03" label="En números" rule={rule} muted={muted}>
                  <Stats accent={accent} muted={muted} />
                </CoverLine>
              </MotionBox>

              <MotionBox {...fadeUp(0.65)} pb={{ base: 0, md: 2 }}>
                <Box display={{ base: "block", md: "none" }}>
                  <HeroActions actions={ACTIONS} full />
                </Box>
                <Box display={{ base: "none", md: "block" }}>
                  <HeroActions actions={ACTIONS} />
                </Box>
              </MotionBox>
            </Flex>

            {/* Columna del arco (desktop) */}
            <Box display={{ base: "none", md: "flex" }} alignItems="flex-end" pb={2}>
              <ArchAvatar h={{ md: "72vh", xl: "min(74vh, 680px)" }} seal />
            </Box>
          </Grid>
        </Box>

        <Box mt={{ base: 8, md: 6 }}>
          <StackTicker rule={rule} muted={muted} />
        </Box>
      </Box>
    </MotionConfig>
  );
};

export default HeroPortfolioA;
