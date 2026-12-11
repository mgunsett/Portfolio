import { Box, Flex, Grid, Heading, Image, Link, Text, VisuallyHidden, useColorModeValue } from "@chakra-ui/react";
import { MotionConfig, useReducedMotion } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import ledLogo from "../../../assets/led_horizontal.png";
import avatarPoint from "../../../assets/mati_avatar_senala.webp";
import {
  ALLIANCE_SPLIT, ALLIANCE_TAGLINE, AUDIENCE, AVATAR_POINT_ALT, EASE, INTRO, PARTNER, PILLARS, ROLE, STACK, TITLE,
} from "./perfilContent";

/**
 * Opción B · "Ficha".
 *
 * El perfil como una ficha técnica en bento: cada celda responde una pregunta
 * (quién, a quién, cómo, con quién, con qué). La tarjeta verde con Matías
 * señalando retoma la del hero C. Las celdas entran en cascada al llegar y,
 * con el mouse, un reflejo sigue al cursor y la celda se eleva.
 */

/** Celda del bento: entrada en cascada + reflejo que sigue al cursor. */
const Cell = ({ i = 0, children, tone = "base", reduce, ...props }) => {
  const baseBg = useColorModeValue("#FBF8F1", "surface");
  const border = useColorModeValue("blackAlpha.200", "whiteAlpha.100");
  const glow = useColorModeValue("rgba(45,90,71,0.14)", "rgba(232,213,163,0.10)");
  const glowBorder = useColorModeValue("rgba(45,90,71,0.45)", "rgba(232,213,163,0.45)");

  const tones = {
    base: { bg: baseBg, borderColor: border },
    green: { bgGradient: "radial(circle at 30% 20%, #3E7660 0%, green 55%, #1E3F31 100%)", borderColor: "transparent", color: "beige" },
    dark: { bg: "background", borderColor: "whiteAlpha.200", color: "beige" },
  };

  const onPointerMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <MotionBox
      position="relative"
      borderRadius={{ base: "2xl", md: "3xl" }}
      border="1px solid"
      overflow="hidden"
      p={{ base: 6, md: 8 }}
      display="flex"
      flexDirection="column"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, ease: EASE, delay: 0.06 * i }}
      whileHover={reduce ? undefined : { y: -4 }}
      onPointerMove={onPointerMove}
      role="group"
      sx={{
        "--mx": "50%",
        "--my": "50%",
        "&::before": {
          content: '""',
          position: "absolute",
          inset: 0,
          borderRadius: "inherit",
          pointerEvents: "none",
          opacity: 0,
          transition: "opacity 0.35s ease",
          background: `radial-gradient(420px circle at var(--mx) var(--my), ${glow}, transparent 60%)`,
        },
        "&::after": {
          content: '""',
          position: "absolute",
          inset: 0,
          borderRadius: "inherit",
          padding: "1px",
          pointerEvents: "none",
          opacity: 0,
          transition: "opacity 0.35s ease",
          background: `radial-gradient(260px circle at var(--mx) var(--my), ${glowBorder}, transparent 70%)`,
          WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        },
        "&:hover::before, &:hover::after, &:focus-within::before, &:focus-within::after": { opacity: 1 },
      }}
      {...tones[tone]}
      {...props}
    >
      <Box position="relative" zIndex={1} flex="1" display="flex" flexDirection="column">
        {children}
      </Box>
    </MotionBox>
  );
};

const Label = ({ children, color }) => (
  <Text fontFamily="space" fontSize="xs" letterSpacing="0.22em" textTransform="uppercase" color={color} mb={4}>
    {children}
  </Text>
);

const ProfessionalProfileB = ({ number = "01" }) => {
  const reduce = useReducedMotion();
  const accent = useColorModeValue("green", "yellow");
  const muted = useColorModeValue("blackAlpha.700", "whiteAlpha.700");
  const line = useColorModeValue("blackAlpha.200", "whiteAlpha.200");
  const chipBg = useColorModeValue("blackAlpha.50", "whiteAlpha.50");

  return (
    <MotionConfig reducedMotion="user">
      <Box
        as="section"
        id="perfil"
        aria-labelledby="perfil-title"
        position="relative"
        px={{ base: 4, md: 12, lg: 24 }}
        py={{ base: 24, md: 32 }}
      >
        <Grid
          maxW="7xl"
          mx="auto"
          templateColumns={{ base: "1fr", md: "repeat(6, 1fr)", lg: "repeat(12, 1fr)" }}
          gap={{ base: 3, md: 4 }}
        >
          {/* Quién: título + perfil */}
          <Cell i={0} reduce={reduce} gridColumn={{ md: "span 6", lg: "span 7" }} gridRow={{ lg: "span 2" }}>
            <Flex direction="column" flex="1" justify="space-between" gap={10}>
              <Box>
                <Flex align="center" gap={4} mb={6}>
                  <Box w={3} h={3} bg="yellow" borderRadius="full" />
                  <Text fontFamily="space" fontSize="sm" letterSpacing="0.2em" fontWeight="semibold" color={accent}>
                    {number}
                  </Text>
                </Flex>
                <Heading
                  as="h2"
                  id="perfil-title"
                  fontSize={{ base: "4xl", md: "5xl", xl: "6xl" }}
                  fontWeight="700"
                  textTransform="uppercase"
                  lineHeight="0.95"
                  letterSpacing="-0.02em"
                >
                  {TITLE[0]}
                  <br />
                  <Box as="span" color={accent}>{TITLE[1]}</Box>
                </Heading>
              </Box>
              <Text fontFamily="space" fontSize={{ base: "md", md: "lg" }} lineHeight="1.7" color={muted} maxW="56ch">
                {INTRO}
              </Text>
            </Flex>
          </Cell>

          {/* Retrato: la tarjeta verde del hero, ahora señalando la ficha */}
          <Cell
            i={1}
            reduce={reduce}
            tone="green"
            gridColumn={{ md: "span 6", lg: "span 5" }}
            gridRow={{ lg: "span 2" }}
            minH={{ base: "360px", md: "420px" }}
            pb={{ base: 0, md: 0 }}
            pt={{ base: 8, md: 10 }}
          >
            <Box
              aria-hidden="true"
              position="absolute"
              inset={0}
              opacity={0.16}
              bgImage="repeating-linear-gradient(115deg, transparent 0 38px, rgba(232,213,163,0.5) 38px 39px)"
            />
            {/* Matías se asoma sobre una repisa: las manos apoyan en el borde y el dedo la señala */}
            <Flex direction="column" flex="1" justify="flex-end" position="relative">
              <Box w="100%" maxW="440px" mx="auto" position="relative" zIndex={1}>
                <Image
                  src={avatarPoint}
                  alt={AVATAR_POINT_ALT}
                  w="100%"
                  h="auto"
                  mb="-9.9%"
                  display="block"
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  transition="transform 0.6s cubic-bezier(0.22,1,0.36,1)"
                  transformOrigin="50% 100%"
                  _groupHover={reduce ? undefined : { transform: "translateY(-6px)" }}
                />
              </Box>
              <Box
                mx={{ base: -6, md: -8 }}
                px={{ base: 6, md: 8 }}
                pt={{ base: 7, md: 8 }}
                pb={{ base: 6, md: 7 }}
                bg="background"
                borderTop="1px solid"
                borderColor="whiteAlpha.200"
              >
                <Text fontFamily="space" fontSize="2xs" letterSpacing="0.22em" textTransform="uppercase" color="whiteAlpha.700" mb={1}>
                  Rol
                </Text>
                <Text fontWeight="700" fontSize={{ base: "md", md: "lg" }} color="beige">
                  {ROLE}
                </Text>
              </Box>
            </Flex>
          </Cell>

          {/* A quién */}
          <Cell i={2} reduce={reduce} gridColumn={{ md: "span 3", lg: "span 4" }}>
            <Label color={muted}>Trabajo con</Label>
            <Box as="ul" listStyleType="none">
              {AUDIENCE.map((a, idx) => (
                <Flex
                  as="li"
                  key={a}
                  align="baseline"
                  justify="space-between"
                  py={2}
                  borderTop={idx ? "1px solid" : "none"}
                  borderColor={line}
                >
                  <Text fontSize={{ base: "2xl", md: "2xl", xl: "3xl" }} fontWeight="700" lineHeight="1.1">
                    {a}
                  </Text>
                  <Text fontFamily="space" fontSize="xs" color={muted}>0{idx + 1}</Text>
                </Flex>
              ))}
            </Box>
          </Cell>

          {/* Cómo: tres pilares */}
          <Cell i={3} reduce={reduce} gridColumn={{ md: "span 3", lg: "span 8" }}>
            <Label color={muted}>Cómo trabajo</Label>
            <Grid templateColumns={{ base: "1fr", lg: "repeat(3, 1fr)" }} gap={{ base: 5, lg: 8 }}>
              {PILLARS.slice(1).map((p) => (
                <Box key={p.id} borderTop="2px solid" borderColor={accent} pt={4}>
                  <Text fontSize={{ base: "lg", md: "xl" }} fontWeight="700" mb={2}>
                    {p.title}
                  </Text>
                  <Text fontFamily="space" fontSize="sm" lineHeight="1.6" color={muted}>
                    {p.text}
                  </Text>
                </Box>
              ))}
            </Grid>
          </Cell>

          {/* Con quién: LED Sports (siempre sobre oscuro: el logo tiene texto blanco) */}
          <Cell i={4} reduce={reduce} tone="dark" gridColumn={{ md: "span 6", lg: "span 8" }}>
            <Flex direction={{ base: "column", lg: "row" }} gap={{ base: 6, lg: 10 }} align={{ lg: "flex-end" }} flex="1">
              <Box flex="1">
                <Label color="whiteAlpha.700">Alianza</Label>
                <Image src={ledLogo} alt={`${PARTNER.name}, ${PARTNER.role.toLowerCase()}`} h={{ base: "26px", md: "30px" }} w="auto" mb={5} loading="lazy" decoding="async" />
                <Text fontSize={{ base: "lg", md: "xl" }} fontWeight="600" lineHeight="1.35" maxW="28ch">
                  {ALLIANCE_TAGLINE}
                </Text>
              </Box>
              <Flex direction={{ base: "column", sm: "row", lg: "column" }} gap={3} align={{ sm: "center", lg: "stretch" }} wrap="wrap" minW={{ lg: "230px" }}>
                {ALLIANCE_SPLIT.map((s) => (
                  <Box key={s.who} px={4} py={3} borderRadius="xl" border="1px solid" borderColor="whiteAlpha.200">
                    <Text fontFamily="space" fontSize="xs" letterSpacing="0.16em" textTransform="uppercase" color="whiteAlpha.700">
                      {s.who}
                    </Text>
                    <Text fontWeight="700" color={s.who === PARTNER.name ? "ledOrange" : "yellow"}>
                      {s.role}
                    </Text>
                  </Box>
                ))}
                <Link
                  href={PARTNER.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  display="inline-flex"
                  alignItems="center"
                  minH="44px"
                  fontFamily="space"
                  fontSize="sm"
                  color="beige"
                  textDecoration="underline"
                  textUnderlineOffset="4px"
                  _hover={{ color: "ledOrange" }}
                  _focusVisible={{ outline: "2px solid", outlineColor: "yellow", outlineOffset: "3px", borderRadius: "sm" }}
                >
                  Conocé {PARTNER.name} ↗
                  <VisuallyHidden>(se abre en una pestaña nueva)</VisuallyHidden>
                </Link>
              </Flex>
            </Flex>
          </Cell>

          {/* Con qué: stack */}
          <Cell i={5} reduce={reduce} gridColumn={{ md: "span 6", lg: "span 4" }}>
            <Flex direction="column" flex="1" justify="space-between" gap={6}>
            <Label color={muted}>Stack de trabajo</Label>
            <Flex wrap="wrap" gap={2}>
              {STACK.map((s) => (
                <Box
                  key={s}
                  px={3}
                  py={1.5}
                  borderRadius="full"
                  border="1px solid"
                  borderColor={line}
                  bg={chipBg}
                  fontFamily="space"
                  fontSize="sm"
                >
                  {s}
                </Box>
              ))}
            </Flex>
            </Flex>
          </Cell>
        </Grid>
      </Box>
    </MotionConfig>
  );
};

export default ProfessionalProfileB;
