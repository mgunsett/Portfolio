import { useRef } from "react";
import { Box, Heading, Text, Stack, Flex, useColorMode } from "@chakra-ui/react";
import { MotionBox } from "../../components/ui/Motion";
import { HeroMobileArt, HeroHalo } from "../../components/hero/HeroArt";
import { useHeroParallax } from "../../hooks/useHeroParallax";
import { Eyebrow, HeroActions, HeroMetaStrip } from "../../components/hero/HeroKit";
import LockerStage from "../../components/hero/LockerStage";
import { ClubChips, FloatingClubCard, MobileJerseyStrip } from "../../components/hero/ClubJerseysUI";
import { useClubHover } from "../../hooks/useClubHover";
import fondoVestuario from "../../assets/fondo_vestuario_vacio.webp";
import { clubsWithPlayers } from "../../data/clubs";
import { playersSummary } from "../../data/players";

const EYEBROW_TEXT = "Sportfolio · Landing Pages";
const ACTIONS = [
  { label: "Ver destacados", sectionId: "casos", variant: "primary" },
  { label: "Ver planes", sectionId: "planes", variant: "secondary" },
];

/**
 * Hero con el vestuario interactivo: cada camiseta es un club con jugadores
 * que tienen su web. Dos variantes para comparar:
 *  - "a" Vestuario vivo: misma composición que el original;
 *    la camiseta se balancea y se prende el foco; ficha al costado.
 *  - "b" Foco en el vestuario: la camiseta sale del locker hacia adelante y el
 *    resto se apaga; chips de clubes en lugar del strip; ficha debajo.
 */
const HeroJerseys = ({ variant = "a" }) => {
  const { colorMode } = useColorMode();
  const dark = colorMode === "dark";
  const parallax = useHeroParallax();
  const hover = useClubHover();
  const jerseyRefs = useRef({});
  const clubs = clubsWithPlayers.filter((c) => c.players.length > 0);
  const activeClub = clubs.find((c) => c.id === hover.activeId) ?? null;
  const isB = variant === "b";

  return (
    <Box
      id="home"
      minH="100vh"
      display="flex"
      alignItems="center"
      px={{ base: 6, md: 12, lg: 48 }}
      py={{ base: 12, md: 0 }}
      pt={{ base: 24, md: 0 }}
      position="relative"
      overflow="hidden"
    >
      <LockerStage
        clubs={clubs}
        variant={variant}
        activeId={hover.activeId}
        onEnter={hover.enter}
        onLeave={hover.leave}
        jerseyRefs={jerseyRefs}
        style={hover.activeId ? undefined : { x: parallax.x, y: parallax.y }}
      />
      <HeroMobileArt dark={dark} src={fondoVestuario} />
      <HeroHalo side="right" />

      <FloatingClubCard
        club={activeClub}
        anchor={hover.anchor}
        onEnter={hover.keep}
        onLeave={hover.leave}
        placement={isB ? "below" : "side"}
        dark={dark}
      />

      {/* ===================== MOBILE ===================== */}
      <MotionBox
        display={{ base: "flex", md: "none" }}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        flexDirection="column"
        alignItems="center"
        textAlign="center"
        w="100%"
        position="relative"
        zIndex={1}
        gap={64}
      >
        {/* Igual que el original: MATÍAS arriba, la cara del avatar libre en el medio */}
        <Flex flexDirection="column" alignItems="center" gap={2}>
          <Eyebrow text={EYEBROW_TEXT} center color={dark ? "beige" : "green"} />
          <Heading as="p" fontSize={{ base: "6xl", sm: "7xl" }} lineHeight="0.95" letterSpacing="-0.02em"
            color={dark ? "green" : "yellow"} textShadow={dark ? "0 4px 24px rgba(0,0,0,0.7)" : "none"}>
            MATÍAS
          </Heading>
        </Flex>
        <Stack spacing={4} align="center" w="100%">
          <Heading as="p" fontSize={{ base: "6xl", sm: "7xl" }} lineHeight="0.95" letterSpacing="-0.02em"
            color={dark ? "beige" : "green"}
            textShadow={dark ? "0 4px 24px rgba(0,0,0,0.7)" : "0 4px 24px rgba(245,240,230,0.85)"}>
            GUNSETT
          </Heading>
          <Text fontSize="sm" letterSpacing="0.1em" textTransform="uppercase" fontWeight="semibold"
            textShadow="0 2px 12px rgba(0,0,0,0.8)">
            Webs para Deportistas Profesionales
          </Text>
          <Box w="100%">
            <Text fontSize="10px" letterSpacing="0.2em" textTransform="uppercase" opacity={0.7}>
              Tocá una camiseta
            </Text>
            <MobileJerseyStrip clubs={clubs} dark={dark} />
          </Box>
          <HeroActions actions={ACTIONS} full />
        </Stack>
      </MotionBox>

      {/* ===================== DESKTOP ===================== */}
      <MotionBox
        display={{ base: "none", md: "block" }}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        w="100%"
        position="relative"
        zIndex={1}
        pointerEvents="none"
      >
        <Stack spacing={7} maxW={{ md: "50%", lg: "48%" }} pointerEvents="auto">
          <Eyebrow text={EYEBROW_TEXT} />

          <Heading as="p" fontSize={{ md: "6xl", lg: "7xl", "2xl": "8xl" }} lineHeight="1">
            MATÍAS <br />
            <Box as="span" color="green">GUNSETT</Box>
          </Heading>

          <Text fontSize={{ md: "md", lg: "lg", xl: "xl" }} letterSpacing="0.12em" textTransform="uppercase" fontWeight="semibold">
            Webs para Deportistas Profesionales
          </Text>

          {isB ? (
            <Stack spacing={3}>
              <Text fontSize="xs" letterSpacing="0.2em" textTransform="uppercase" color={dark ? "yellow" : "green"} opacity={0.7}>
                +{playersSummary.count} jugadores · elegí un club
              </Text>
              <ClubChips
                clubs={clubs}
                activeId={hover.activeId}
                onEnter={hover.enter}
                onLeave={hover.leave}
                jerseyRefs={jerseyRefs}
                dark={dark}
              />
            </Stack>
          ) : (
            <Flex direction="column" gap={2}>
              <HeroMetaStrip lead={`+${playersSummary.count} jugadores`} items={playersSummary.clubs} limit={3} more="y más..." />
              <Text fontSize="xs" opacity={0.55} letterSpacing="0.08em">
                Pasá el mouse por las camisetas del vestuario →
              </Text>
            </Flex>
          )}

          <HeroActions actions={ACTIONS} />
        </Stack>
      </MotionBox>
    </Box>
  );
};

export default HeroJerseys;
