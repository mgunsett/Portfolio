import { Box, Button, Flex, Grid, GridItem, Image, Text } from "@chakra-ui/react";
import { useReducedMotion } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import SectionShell from "./SectionShell";
import { ATTRIBUTES, CAREER, IMAGES, SEASON, moduleById } from "./modules";
import { useLpTokens } from "./useLpTokens";

/**
 * Opción C · Anatomía
 *
 * La landing desarmada en sus piezas, como una lámina editorial: un bento
 * donde cada tarjeta es un módulo real (captura o versión dibujada) con su
 * micro-animación. Se entiende de un vistazo qué incluye, sin interacción
 * obligatoria, y cierra con un CTA a planes.
 *
 * Las tarjetas son siempre oscuras (son "pantallas"), en ambos modos de color.
 */
const ease = [0.22, 1, 0.36, 1];

const PINS = [
  { n: 1, label: "Nombre e identidad", x: 0.27, y: 0.31, side: "right" },
  { n: 2, label: "Números de la temporada", x: 0.5, y: 0.62, side: "right" },
  { n: 3, label: "Último y próximo partido", x: 0.82, y: 0.89, side: "left" },
];

const BentoCard = ({ module, index, children, reduced, bodyFirst = false, ...props }) => (
  <MotionBox
    as="article"
    position="relative"
    bg="surface"
    color="beige"
    border="1px solid"
    borderColor="whiteAlpha.200"
    borderRadius="2xl"
    overflow="hidden"
    display="flex"
    flexDirection="column"
    role="group"
    initial={reduced ? false : { opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.25 }}
    transition={{ duration: 0.6, delay: reduced ? 0 : (index % 4) * 0.08, ease }}
    whileHover={reduced ? undefined : { y: -4 }}
    _hover={{ borderColor: "rgba(232,213,163,0.45)" }}
    sx={{ transitionProperty: "border-color", transitionDuration: "0.3s" }}
    {...props}
  >
    {bodyFirst && children}
    <Box p={{ base: 5, md: 6 }}>
      <Flex align="center" gap={2} mb={3}>
        <Text fontFamily="space" fontSize="xs" color="yellow" letterSpacing="0.15em">
          {String(index + 1).padStart(2, "0")}
        </Text>
        <Box w="16px" h="1px" bg="green" />
        <Text fontFamily="space" fontSize="xs" color="yellow" letterSpacing="0.2em" textTransform="uppercase">
          {module.label}
        </Text>
        {module.plan === "pro" && (
          <Text
            ml="auto"
            fontFamily="space"
            fontSize="10px"
            letterSpacing="0.15em"
            px={2}
            py={0.5}
            borderRadius="full"
            border="1px solid"
            borderColor="whiteAlpha.300"
            color="whiteAlpha.700"
          >
            PLAN PRO
          </Text>
        )}
      </Flex>
      <Text as="h3" fontWeight="bold" fontSize={{ base: "lg", md: "xl" }} textTransform="uppercase" lineHeight="1.15" mb={2}>
        {module.title}
      </Text>
      <Text fontFamily="space" fontSize="sm" color="whiteAlpha.700" lineHeight="1.55">
        {module.text}
      </Text>
    </Box>
    {!bodyFirst && children}
  </MotionBox>
);

/** Portada con anotaciones tipo lámina técnica. */
const CoverVisual = ({ reduced }) => (
  <Box position="relative" borderBottom="1px solid" borderColor="whiteAlpha.100">
    <Image src={IMAGES.hero} alt={moduleById("portada").alt} w="100%" display="block" sx={{ aspectRatio: "1440 / 900" }} />
    <Box position="absolute" inset={0} bgGradient="linear(to-t, surface, transparent 35%)" pointerEvents="none" />
    {PINS.map((p, i) => (
      <MotionBox
        key={p.n}
        position="absolute"
        left={`${p.x * 100}%`}
        top={`${p.y * 100}%`}
        initial={reduced ? false : { opacity: 0, scale: 0.6 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, delay: reduced ? 0 : 0.5 + i * 0.2 }}
        aria-hidden="true"
      >
        <Flex
          align="center"
          gap={2}
          transform={p.side === "left" ? "translate(calc(-100% + 11px), -50%)" : "translate(-11px, -50%)"}
          direction={p.side === "left" ? "row-reverse" : "row"}
        >
          <Flex
            w="22px"
            h="22px"
            borderRadius="full"
            bg="yellow"
            color="background"
            fontFamily="space"
            fontWeight="bold"
            fontSize="11px"
            align="center"
            justify="center"
            boxShadow="0 0 0 4px rgba(11,11,11,0.55)"
            flexShrink={0}
          >
            {p.n}
          </Flex>
          <Text
            display={{ base: "none", md: "block" }}
            whiteSpace="nowrap"
            fontFamily="space"
            fontSize="xs"
            px={2.5}
            py={1}
            borderRadius="full"
            bg="rgba(11,11,11,0.82)"
            border="1px solid"
            borderColor="whiteAlpha.300"
            color="beige"
          >
            {p.label}
          </Text>
        </Flex>
      </MotionBox>
    ))}
  </Box>
);

/** Captura real de un módulo, con zoom suave al pasar el mouse. */
const ShotVisual = ({ id, pos = "50% 0%", h = { base: "190px", md: "220px" } }) => {
  const m = moduleById(id);
  return (
    <Flex direction="column" flex="1" px={{ base: 5, md: 6 }} pb={{ base: 5, md: 6 }}>
      <Box flex="1" borderRadius="xl" overflow="hidden" border="1px solid" borderColor="whiteAlpha.100" minH={h} bg="#050B14" position="relative">
        <Image
          src={m.img}
          alt={m.alt}
          position="absolute"
          inset={0}
          w="100%"
          h="100%"
          objectFit="cover"
          objectPosition={pos}
          display="block"
          loading="lazy"
          transition="transform 0.6s"
          _groupHover={{ transform: "scale(1.04)" }}
        />
      </Box>
    </Flex>
  );
};

const StatsVisual = ({ reduced }) => (
  <Box px={{ base: 5, md: 6 }} pb={{ base: 5, md: 6 }} mt="auto">
    <Grid templateColumns="repeat(4, 1fr)" gap={2} mb={5}>
      {SEASON.map((s) => (
        <Box key={s.label} borderRadius="lg" bg="whiteAlpha.50" border="1px solid" borderColor="whiteAlpha.100" px={2} py={3} textAlign="center">
          <Text fontWeight="800" fontSize={{ base: "xl", md: "2xl" }} color={s.label === "Goles" ? "yellow" : "beige"} lineHeight="1">
            {s.value}
          </Text>
          <Text mt={1} fontFamily="space" fontSize="10px" letterSpacing="0.12em" textTransform="uppercase" color="whiteAlpha.600">
            {s.label}
          </Text>
        </Box>
      ))}
    </Grid>
    <Box as="dl" display="grid" gap={3}>
      {ATTRIBUTES.map((a, i) => (
        <Grid key={a.label} templateColumns="112px 1fr 28px" alignItems="center" gap={3}>
          <Text as="dt" fontFamily="space" fontSize="xs" color="whiteAlpha.700" textTransform="uppercase" letterSpacing="0.1em">
            {a.label}
          </Text>
          <Box h="6px" bg="whiteAlpha.100" borderRadius="full" overflow="hidden" aria-hidden="true">
            <MotionBox
              h="100%"
              bgGradient="linear(to-r, green, yellow)"
              borderRadius="full"
              initial={reduced ? false : { scaleX: 0 }}
              whileInView={{ scaleX: a.value / 100 }}
              animate={reduced ? { scaleX: a.value / 100 } : undefined}
              viewport={{ once: true }}
              transition={{ duration: 1, delay: reduced ? 0 : 0.3 + i * 0.12, ease }}
              style={{ transformOrigin: "left" }}
            />
          </Box>
          <Text as="dd" fontFamily="space" fontSize="sm" fontWeight="bold" textAlign="right">
            {a.value}
          </Text>
        </Grid>
      ))}
    </Box>
  </Box>
);

const CareerVisual = ({ reduced }) => (
  <Box px={{ base: 5, md: 6 }} pb={{ base: 5, md: 6 }} mt="auto" position="relative">
    <Box as="ol" listStyleType="none" position="relative" pl={6}>
      <Box position="absolute" left="5px" top="8px" bottom="8px" w="1px" bg="whiteAlpha.200" />
      <MotionBox
        position="absolute"
        left="5px"
        top="8px"
        bottom="8px"
        w="1px"
        bg="yellow"
        initial={reduced ? false : { scaleY: 0 }}
        whileInView={{ scaleY: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, delay: 0.3, ease }}
        style={{ transformOrigin: "top" }}
      />
      {CAREER.map((c, i) => (
        <Flex as="li" key={c.club} align="baseline" justify="space-between" gap={3} py={1} position="relative">
          <Box
            position="absolute"
            left="-23px"
            top="50%"
            transform="translateY(-50%)"
            w="11px"
            h="11px"
            borderRadius="full"
            bg={i === 0 ? "yellow" : "surface"}
            border="1px solid"
            borderColor="yellow"
          />
          <Text fontWeight="bold" fontSize="sm" textTransform="uppercase">
            {c.club}
          </Text>
          <Text fontFamily="space" fontSize="xs" color="whiteAlpha.600" letterSpacing="0.05em" whiteSpace="nowrap">
            {c.years} · <Box as="span" color="yellow">{c.goals} G</Box>
          </Text>
        </Flex>
      ))}
    </Box>
  </Box>
);

const MobileVisual = ({ reduced }) => (
  <Flex flex="1" align="flex-end" justify="center" pt={2} position="relative" minH={{ base: "260px", lg: "0" }}>
    <Box position="absolute" bottom="-20%" left="50%" transform="translateX(-50%)" w="80%" h="70%" bg="green" opacity={0.5} filter="blur(60px)" borderRadius="full" />
    <MotionBox
      position="relative"
      w={{ base: "200px", lg: "68%" }}
      maxW="230px"
      bg="green"
      p="6px"
      pb={0}
      borderTopRadius="30px"
      boxShadow="0 -10px 40px rgba(0,0,0,0.5)"
      initial={reduced ? false : { y: 40 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, delay: 0.2, ease }}
    >
      <Box borderTopRadius="24px" overflow="hidden" h={{ base: "260px", lg: "300px" }} position="relative">
        <Image src={IMAGES.mobileHero} alt={moduleById("mobile").alt} w="100%" h="100%" objectFit="cover" objectPosition="top" />
        <Box position="absolute" top="8px" left="50%" transform="translateX(-50%)" w="32%" h="14px" bg="black" borderRadius="full" />
      </Box>
    </MotionBox>
  </Flex>
);

const OptionC = () => {
  const reduced = useReducedMotion();
  const tokens = useLpTokens();
  const m = (id) => moduleById(id);

  return (
    <SectionShell
      subtitle="La landing de Ronaldo Martínez, desarmada. Cada jugador recibe estos módulos con su nombre, sus fotos y sus números, en un solo link para mandar a clubes y representantes."
      headerAside={
        <Flex align="flex-end" gap={4} mt={{ base: 8, lg: 0 }} flexShrink={0}>
          <Text fontWeight="800" fontSize={{ base: "6xl", md: "8xl" }} lineHeight="0.8" color={tokens.accent}>
            08
          </Text>
          <Text fontFamily="space" fontSize="xs" letterSpacing="0.2em" textTransform="uppercase" color={tokens.muted} pb={1} lineHeight="1.6">
            módulos
            <br />1 link
            <br />0 vueltas
          </Text>
        </Flex>
      }
    >
      <Grid
        mt={{ base: 10, md: 14 }}
        templateColumns={{ base: "1fr", md: "repeat(6, 1fr)", lg: "repeat(12, 1fr)" }}
        gap={{ base: 4, md: 5 }}
        sx={{ ".lp-c-live": reduced ? {} : { animation: "lpPulse 1.6s ease-in-out infinite" }, "@keyframes lpPulse": { "0%,100%": { opacity: 1 }, "50%": { opacity: 0.25 } } }}
      >
        <GridItem colSpan={{ base: 1, md: 6, lg: 7 }} display="flex">
          <BentoCard module={m("portada")} index={0} reduced={reduced} bodyFirst w="100%">
            <CoverVisual reduced={reduced} />
          </BentoCard>
        </GridItem>

        <GridItem colSpan={{ base: 1, md: 6, lg: 5 }} display="flex">
          <BentoCard module={m("estadisticas")} index={1} reduced={reduced} w="100%">
            <StatsVisual reduced={reduced} />
          </BentoCard>
        </GridItem>

        <GridItem colSpan={{ base: 1, md: 6, lg: 5 }} display="flex">
          <BentoCard module={m("videos")} index={2} reduced={reduced} w="100%">
            <ShotVisual id="videos" pos="0% 0%" />
          </BentoCard>
        </GridItem>

        <GridItem colSpan={{ base: 1, md: 3, lg: 4 }} display="flex">
          <BentoCard module={m("clubes")} index={3} reduced={reduced} w="100%">
            <CareerVisual reduced={reduced} />
          </BentoCard>
        </GridItem>

        <GridItem colSpan={{ base: 1, md: 3, lg: 3 }} display="flex">
          <BentoCard module={m("mobile")} index={4} reduced={reduced} w="100%">
            <MobileVisual reduced={reduced} />
          </BentoCard>
        </GridItem>

        <GridItem colSpan={{ base: 1, md: 3, lg: 4 }} display="flex">
          <BentoCard module={m("galeria")} index={5} reduced={reduced} w="100%">
            <ShotVisual id="galeria" pos="0% 0%" />
          </BentoCard>
        </GridItem>

        <GridItem colSpan={{ base: 1, md: 3, lg: 4 }} display="flex">
          <BentoCard module={m("prensa")} index={6} reduced={reduced} w="100%">
            <ShotVisual id="prensa" pos="0% 0%" />
          </BentoCard>
        </GridItem>

        <GridItem colSpan={{ base: 1, md: 6, lg: 4 }} display="flex">
          <BentoCard module={m("contacto")} index={7} reduced={reduced} w="100%">
            <ShotVisual id="contacto" pos="0% 0%" />
          </BentoCard>
        </GridItem>

        <GridItem colSpan={{ base: 1, md: 6, lg: 12 }}>
          <MotionBox
            display="flex"
            flexDirection={{ base: "column", md: "row" }}
            alignItems={{ base: "flex-start", md: "center" }}
            justifyContent="space-between"
            gap={5}
            px={{ base: 5, md: 8 }}
            py={{ base: 6, md: 6 }}
            borderRadius="2xl"
            border="1px dashed"
            borderColor={tokens.line}
            initial={reduced ? false : { opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <Box>
              <Text fontWeight="bold" fontSize={{ base: "lg", md: "xl" }} textTransform="uppercase">
                Todo esto, con tu nombre.
              </Text>
              <Text fontFamily="space" fontSize="sm" color={tokens.muted} mt={1}>
                Diseño exclusivo, dominio propio y lista para compartir por WhatsApp.
              </Text>
            </Box>
            <Button
              as="a"
              href="#planes"
              minH="48px"
              px={7}
              borderRadius="full"
              bg="yellow"
              color="background"
              fontFamily="space"
              fontWeight="bold"
              _hover={{ bg: "beige" }}
              _focusVisible={{ outline: "2px solid", outlineColor: tokens.accent, outlineOffset: "3px" }}
              flexShrink={0}
            >
              Ver planes
            </Button>
          </MotionBox>
        </GridItem>
      </Grid>
    </SectionShell>
  );
};

export default OptionC;
