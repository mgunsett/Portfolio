import { Box, Flex, Link, Stack, Text, useColorMode } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { MotionBox } from "../../components/ui/Motion";
import { HeroSideArt, HeroMobileArt, HeroHalo } from "../../components/hero/HeroArt";
import { HeroActions, HeroMetaStrip } from "../../components/hero/HeroKit";
import { useHeroParallax } from "../../hooks/useHeroParallax";
import { playersSummary } from "../../data/players";
import { whatsappLink } from "../../config/brand";
import { trackWhatsApp } from "../../lib/analytics";
import { ForLed, SplitCta, SportfolioLogo } from "../../components/hero/SportfolioBrand";

const fade = (delay) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay },
});


/* ------------------------------------------------------------------ */
/* Contenido desktop de cada diseño                                    */
/* ------------------------------------------------------------------ */

/** 1 · Firma: logo + "for LED" con línea, subtítulo, clubes y los dos CTAs de siempre. */
const DesktopFirma = ({ dark }) => (
  <Stack spacing={7} maxW={{ md: "50%", lg: "46%" }}>
    <Text {...fade(0)} as={motion.p} fontSize="sm" letterSpacing="0.3em" textTransform="uppercase" color={dark ? "yellow" : "green"} opacity={0.8}>
      Landing pages para futbolistas
    </Text>
    <Stack spacing={5}>
      <SportfolioLogo dark={dark} maxW="560px" />
      <MotionBox {...fade(0.9)}>
        <ForLed style="line" dark={dark} />
      </MotionBox>
    </Stack>
    <MotionBox {...fade(1.05)}>
      <Text fontSize={{ md: "md", lg: "lg" }} letterSpacing="0.12em" textTransform="uppercase" fontWeight="semibold">
        Webs para deportistas profesionales
      </Text>
      <HeroMetaStrip lead={`+${playersSummary.count} jugadores`} items={playersSummary.clubs} limit={3} more="y más..." />
    </MotionBox>
    <MotionBox {...fade(1.2)}>
      <HeroActions
        actions={[
          { label: "Ver destacados", sectionId: "casos", variant: "primary" },
          { label: "Ver planes", sectionId: "planes", variant: "secondary" },
        ]}
      />
    </MotionBox>
  </Stack>
);

/** 3 · Póster: logo grande e inclinado, "for LED" como firma bajo "WEB", CTA segmentado. */
const DesktopPoster = ({ dark }) => (
  <Stack spacing={8} maxW={{ md: "54%", lg: "52%" }}>
    <Box>
      <MotionBox
        initial={{ scale: 1.25, opacity: 0, rotate: -8 }}
        animate={{ scale: 1, opacity: 1, rotate: -4 }}
        transition={{ type: "spring", stiffness: 120, damping: 14, delay: 0.1 }}
        style={{ transformOrigin: "30% 60%" }}
      >
        <SportfolioLogo dark={dark} maxW="680px" delay={0.1} />
      </MotionBox>
      <MotionBox {...fade(1)} maxW="680px" mt={4} pr={{ md: 2, lg: 6 }}>
        <ForLed style="stamp" dark={dark} />
      </MotionBox>
    </Box>
    <MotionBox {...fade(1.15)}>
      <Flex align="center" gap={4}>
        <Text fontFamily="space" fontSize="xs" letterSpacing="0.25em" textTransform="uppercase" color={dark ? "yellow" : "green"}>
          01 Diseño
        </Text>
        <Box w="16px" h="1px" bg="currentColor" opacity={0.4} />
        <Text fontFamily="space" fontSize="xs" letterSpacing="0.25em" textTransform="uppercase" color={dark ? "yellow" : "green"}>
          02 Desarrollo
        </Text>
        <Box w="16px" h="1px" bg="currentColor" opacity={0.4} />
        <Text fontFamily="space" fontSize="xs" letterSpacing="0.25em" textTransform="uppercase" color={dark ? "yellow" : "green"}>
          03 Publicación
        </Text>
      </Flex>
      <Text mt={4} fontSize={{ md: "md", lg: "lg" }} opacity={0.85} maxW="480px">
        Landing pages para futbolistas profesionales: tu presencia digital propia, lista para representar, difundir y abrir puertas.
      </Text>
    </MotionBox>
    <MotionBox {...fade(1.3)}>
      <SplitCta />
      <Text mt={3} fontSize="xs" opacity={0.6}>
        ¿Preferís hablarlo?{" "}
        <Link href={whatsappLink()} isExternal onClick={() => trackWhatsApp({ origen: "hero" })} textDecoration="underline">
          Escribime por WhatsApp
        </Link>
      </Text>
    </MotionBox>
  </Stack>
);

/* ------------------------------------------------------------------ */
/* Mobile: logo arriba, la cara del avatar libre, textos y CTAs abajo   */
/* ------------------------------------------------------------------ */

const Mobile = ({ variant, dark }) => (
  <MotionBox
    display={{ base: "flex", md: "none" }}
    flexDirection="column"
    alignItems="center"
    textAlign="center"
    justifyContent="space-between"
    alignSelf="stretch"
    minH="calc(100svh - 170px)"
    w="100%"
    position="relative"
    zIndex={1}
    gap={8}
  >
    <Stack spacing={4} align="center" w="100%">
      <Box w="100%" px={2} transform={variant === "3" ? "rotate(-4deg)" : undefined}>
        <SportfolioLogo dark={dark} maxW="340px" center />
      </Box>
      {variant === "1" && <ForLed style="line" dark={dark} center />}
      {variant === "3" && <ForLed style="stamp" dark={dark} center />}
    </Stack>

    <Stack spacing={5} align="center" w="100%" {...fade(1)} as={motion.div}>
      <>
          <Text fontSize="sm" letterSpacing="0.1em" textTransform="uppercase" fontWeight="semibold" textShadow="0 2px 12px rgba(0,0,0,0.8)">
            Webs para deportistas profesionales
          </Text>
          {variant === "3" ? (
            <SplitCta full />
          ) : (
            <HeroActions
              full
              actions={[
                { label: "Ver destacados", sectionId: "casos", variant: "primary" },
                { label: "Ver planes", sectionId: "planes", variant: "secondary" },
              ]}
            />
          )}
      </>
    </Stack>
  </MotionBox>
);

/**
 * Hero de Sportfolio con el logo "Sportfolio Web · for LED Sports" en lugar
 * del nombre. Mismo fondo que el hero actual. Tres diseños para comparar:
 *  "1" Firma · "3" Póster. (El "2" Sello pasó a ser el hero oficial:
 *  src/components/sportfolio/Hero.jsx.)
 */
const HeroLogo = ({ variant = "1" }) => {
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

      <Mobile variant={variant} dark={dark} />

      <Box display={{ base: "none", md: "block" }} w="100%" position="relative" zIndex={1}>
        {variant === "3" ? <DesktopPoster dark={dark} /> : <DesktopFirma dark={dark} />}
      </Box>
    </Box>
  );
};

export default HeroLogo;
