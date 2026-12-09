import { Box, Flex, Stack, Text, useColorMode } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { MotionBox } from "../ui/Motion";
import { HeroSideArt, HeroMobileArt, HeroHalo } from "../hero/HeroArt";
import { ForLed, SportfolioLogo, Stat, TextLink, WhatsAppCta } from "../hero/SportfolioBrand";
import { useHeroParallax } from "../../hooks/useHeroParallax";
import { playersSummary } from "../../data/players";
import { clubsWithPlayers } from "../../data/clubs";
import { scrollToSection } from "../../utils/scrollToSection";

/**
 * Hero de Sportfolio · diseño "Sello" (elegido entre las plantillas de
 * src/plantillas/hero).
 *
 * Sportfolio es la línea de landings que hago para LED Sports: por eso la
 * firma "for LED Sports" encabeza el hero, antes que el logo.
 */

const activeClubs = clubsWithPlayers.filter((c) => c.players.length > 0);

const STATS = [
  { value: `+${playersSummary.count}`, label: "Jugadores" },
  { value: activeClubs.length, label: "Clubes" },
  { value: new Set(activeClubs.map((c) => c.country)).size, label: "Países" },
];

const CLAIM_LEAD = "Tu carrera merece una web";
const CLAIM_ACCENT = "a tu altura.";

const fade = (delay) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay },
});

const Claim = ({ dark, ...props }) => (
  <Text fontWeight="bold" lineHeight="1.15" {...props}>
    {CLAIM_LEAD}{" "}
    <Box as="span" color={dark ? "yellow" : "green"}>
      {CLAIM_ACCENT}
    </Box>
  </Text>
);

const Stats = ({ dark, gap, justify }) => (
  <Flex gap={gap} justify={justify}>
    {STATS.map((s) => (
      <Stat key={s.label} {...s} dark={dark} />
    ))}
  </Flex>
);

const Hero = () => {
  const { colorMode } = useColorMode();
  const dark = colorMode === "dark";
  const parallax = useHeroParallax();

  return (
    <Box
      id="home"
      minH="100vh"
      display="flex"
      alignItems="center"
      px={{ base: 6, md: 12, lg: 48 }}
      py={{ base: 12, md: 0 }}
      pt={{ base: 20, md: 0 }}
      position="relative"
      overflow="hidden"
    >
      <HeroSideArt dark={dark} style={parallax} side="right" alt="Matías Gunsett trabajando en un vestuario de fútbol" />
      <HeroMobileArt dark={dark} position="50% 18%" />
      <HeroHalo side="right" />

      {/* ===================== MOBILE ===================== */}
      {/* Logo arriba, la cara del avatar libre en el medio, claim y CTA abajo */}
      <Flex
        display={{ base: "flex", md: "none" }}
        direction="column"
        align="center"
        justify="space-between"
        textAlign="center"
        alignSelf="stretch"
        minH="calc(100svh - 170px)"
        w="100%"
        position="relative"
        zIndex={1}
        gap={8}
      >
        <Stack spacing={4} align="center" w="100%">
          <ForLed style="pill" dark={dark} center />
          <Box w="100%" px={2}>
            <SportfolioLogo dark={dark} maxW="340px" center />
          </Box>
        </Stack>

        <Stack as={motion.div} {...fade(1)} spacing={5} align="center" w="100%">
          <Claim dark={dark} fontSize="2xl" textShadow="0 2px 14px rgba(0,0,0,0.85)" />
          <Stats dark={dark} gap={8} justify="center" />
          <WhatsAppCta full />
          <TextLink dark={dark} onClick={() => scrollToSection("casos")}>
            Ver casos
          </TextLink>
        </Stack>
      </Flex>

      {/* ===================== DESKTOP ===================== */}
      <Box display={{ base: "none", md: "block" }} w="100%" position="relative" zIndex={1}>
        <Stack spacing={7} maxW={{ md: "50%", lg: "46%" }}>
          <MotionBox {...fade(0)}>
            <ForLed style="pill" dark={dark} />
          </MotionBox>
          <SportfolioLogo dark={dark} maxW="580px" delay={0.25} />
          <MotionBox {...fade(1)}>
            <Claim dark={dark} fontSize={{ md: "2xl", lg: "3xl" }} maxW="520px" />
          </MotionBox>
          <MotionBox {...fade(1.15)}>
            <Stats dark={dark} gap={10} />
          </MotionBox>
          <MotionBox {...fade(1.3)}>
            <Flex align="center" gap={8}>
              <WhatsAppCta />
              <TextLink dark={dark} onClick={() => scrollToSection("casos")}>
                Ver casos
              </TextLink>
            </Flex>
          </MotionBox>
        </Stack>
      </Box>
    </Box>
  );
};

export default Hero;
