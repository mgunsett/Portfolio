import { Box, Button, Flex, Image, Link, Stack, Text, useColorMode } from "@chakra-ui/react";
import { ArrowForwardIcon } from "@chakra-ui/icons";
import { motion } from "framer-motion";
import { MotionBox } from "../ui/Motion";
import { HeroSideArt, HeroMobileArt, HeroHalo } from "../hero/HeroArt";
import { HeroActions, HeroMetaStrip } from "../hero/HeroKit";
import { useHeroParallax } from "../../hooks/useHeroParallax";
import { playersSummary } from "../../data/players";
import { clubsWithPlayers } from "../../data/clubs";
import { whatsappLink } from "../../config/brand";
import { trackWhatsApp } from "../../lib/analytics";
import { scrollToSection } from "../../utils/scrollToSection";
import sportfolioLogo from "../../assets/sportfolio_web_logo.webp";
import ledLogo from "../../assets/led_horizontal.png";

const MotionImg = motion.img;

const clubsCount = clubsWithPlayers.filter((c) => c.players.length > 0).length;
const countriesCount = new Set(
  clubsWithPlayers.filter((c) => c.players.length > 0).map((c) => c.country),
).size;

/**
 * Logo "Sportfolio Web". Entra con un barrido de pincel (clip-path de izquierda
 * a derecha), como si se pintara. En modo claro se oscurece: el original es
 * crema + blanco y se perdería sobre el beige.
 */
const SportfolioLogo = ({ dark, maxW, tilt = 0, delay = 0.15, center }) => (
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
const LedMark = ({ h, dark }) => (
  <Image
    src={ledLogo}
    alt="LED Sports"
    h={h}
    w="auto"
    filter={dark ? "none" : "invert(0.85) hue-rotate(180deg) saturate(2.2)"}
  />
);

/** "for LED Sports": tres tratamientos, uno por diseño. */
const ForLed = ({ style = "line", dark, center }) => {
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
        <Box w="1px" h="14px" bg={muted} opacity={0.5} />
        <Text fontFamily="space" fontSize="10px" letterSpacing="0.18em" textTransform="uppercase" color={muted}>
          Línea oficial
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

const fade = (delay) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay },
});

/** Botón principal a WhatsApp (diseño 2). */
const WhatsAppCta = ({ full, label = "Quiero mi web" }) => (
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

const TextLink = ({ children, onClick, dark }) => (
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
const SplitCta = ({ full }) => (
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

const Stat = ({ value, label, dark }) => (
  <Box>
    <Text fontFamily="space" fontWeight="bold" fontSize={{ base: "2xl", md: "3xl" }} lineHeight="1" color={dark ? "yellow" : "green"}>
      {value}
    </Text>
    <Text fontSize="10px" letterSpacing="0.2em" textTransform="uppercase" opacity={0.65} mt={1}>
      {label}
    </Text>
  </Box>
);

const STATS = [
  { value: `+${playersSummary.count}`, label: "Jugadores" },
  { value: clubsCount, label: "Clubes" },
  { value: countriesCount, label: "Países" },
];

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

/** 2 · Sello: logo + pill "for LED · Línea oficial", frase, métricas y CTA a WhatsApp. */
const DesktopSello = ({ dark }) => (
  <Stack spacing={7} maxW={{ md: "50%", lg: "46%" }}>
    <MotionBox {...fade(0)}>
      <ForLed style="pill" dark={dark} />
    </MotionBox>
    <SportfolioLogo dark={dark} maxW="580px" delay={0.25} />
    <MotionBox {...fade(1)}>
      <Text fontSize={{ md: "2xl", lg: "3xl" }} fontWeight="bold" lineHeight="1.15" maxW="520px">
        Tu carrera merece una web{" "}
        <Box as="span" color={dark ? "yellow" : "green"}>
          a tu altura.
        </Box>
      </Text>
    </MotionBox>
    <MotionBox {...fade(1.15)}>
      <Flex gap={10}>
        {STATS.map((s) => (
          <Stat key={s.label} {...s} dark={dark} />
        ))}
      </Flex>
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
      {variant === "2" && <ForLed style="pill" dark={dark} center />}
      <Box w="100%" px={2} transform={variant === "3" ? "rotate(-4deg)" : undefined}>
        <SportfolioLogo dark={dark} maxW="340px" center />
      </Box>
      {variant === "1" && <ForLed style="line" dark={dark} center />}
      {variant === "3" && <ForLed style="stamp" dark={dark} center />}
    </Stack>

    <Stack spacing={5} align="center" w="100%" {...fade(1)} as={motion.div}>
      {variant === "2" ? (
        <>
          <Text fontSize="2xl" fontWeight="bold" lineHeight="1.15" textShadow="0 2px 14px rgba(0,0,0,0.85)">
            Tu carrera merece una web <Box as="span" color={dark ? "yellow" : "green"}>a tu altura.</Box>
          </Text>
          <Flex gap={8} justify="center">
            {STATS.map((s) => (
              <Stat key={s.label} {...s} dark={dark} />
            ))}
          </Flex>
          <WhatsAppCta full />
          <TextLink dark={dark} onClick={() => scrollToSection("casos")}>Ver casos</TextLink>
        </>
      ) : (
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
      )}
    </Stack>
  </MotionBox>
);

/**
 * Hero de Sportfolio con el logo "Sportfolio Web · for LED Sports" en lugar
 * del nombre. Mismo fondo que el hero actual. Tres diseños para comparar:
 *  "1" Firma · "2" Sello · "3" Póster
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
        {variant === "2" ? <DesktopSello dark={dark} /> : variant === "3" ? <DesktopPoster dark={dark} /> : <DesktopFirma dark={dark} />}
      </Box>
    </Box>
  );
};

export default HeroLogo;
