import { useRef, useSyncExternalStore } from "react";
import { Box, Flex, Grid, Heading, Image, Text, useColorModeValue } from "@chakra-ui/react";
import {
  MotionConfig, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform,
} from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import { HeroActions } from "../../hero/HeroKit";
import avatarBust from "../../../assets/mati_avatar3.webp";
import {
  ACTIONS, AVATAR_ALT, CLAIM, FIRST_NAME, LAST_NAME, SPECIALTY, SPECIALTY_BRAND, STACK, STATS,
} from "./heroContent";

/**
 * Opción C · "Zoom out".
 *
 * El hero arranca como una gran tarjeta verde a sangre con el retrato de
 * Matías y el nombre en grande. Al hacer scroll la escena queda fijada y la
 * tarjeta se contrae hasta ser un retrato enmarcado; el nombre se acomoda en
 * su columna, el stack corre detrás, las métricas cuentan hacia arriba y
 * aparecen los CTAs. Recién después sigue el resto de la página.
 *
 * Con prefers-reduced-motion no hay pin ni scroll-animation: se muestra
 * directamente el estado final.
 */

const EASE = [0.22, 1, 0.36, 1];
const MotionSpan = motion.span;
const MotionP = motion.p;
const BEIGE = "#F8F6F1";
const YELLOW = "#E8D5A3";
const GREEN = "#2D5A47";
const DARK = "#0B0B0B";

// Geometría de la tarjeta: [top, right, bottom, left] en % del escenario.
const LAYOUT = {
  desktop: {
    cardFrom: [11, 2, 3, 2],
    cardTo: [15, 53, 7, 5],
    radius: [32, 28],
    bustScale: [1.18, 1],
    bustY: ["4vh", "0vh"],
    nameScale: [1.05, 1],
  },
  mobile: {
    cardFrom: [11, 3, 3, 3],
    cardTo: [12, 5, 49, 5],
    radius: [28, 24],
    bustScale: [1.12, 1],
    bustY: ["6vh", "0vh"],
    nameScale: [1, 1],
  },
};

const DESKTOP_QUERY = "(min-width: 48em)";
const subscribe = (cb) => {
  const mq = window.matchMedia(DESKTOP_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const useIsDesktop = () =>
  useSyncExternalStore(subscribe, () => window.matchMedia(DESKTOP_QUERY).matches, () => true);

const mix = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Métrica que cuenta hacia arriba ligada al progreso del scroll. */
const CountStat = ({ progress, value, label, accent, muted }) => {
  const number = parseInt(value, 10) || 0;
  const suffix = value.replace(String(number), "");
  const count = useTransform(progress, [0.5, 0.82], [0, number], { clamp: true });
  const rounded = useTransform(count, (v) => `${Math.round(v)}${suffix}`);

  return (
    <Box>
      <Text as="span" display="block" fontSize={{ base: "3xl", md: "4xl", xl: "5xl" }} fontWeight="bold" lineHeight="1" color={accent}>
        <MotionSpan aria-hidden="true">{rounded}</MotionSpan>
        <Box as="span" srOnly>{value}</Box>
      </Text>
      <Text fontFamily="space" fontSize={{ base: "2xs", md: "xs" }} textTransform="uppercase" letterSpacing="0.08em" color={muted} mt={1}>
        {label}
      </Text>
    </Box>
  );
};

/** Bloque que entra con el scroll entre `from` y `to` del progreso. */
const ScrollReveal = ({ progress, from, to, children, ...props }) => {
  const opacity = useTransform(progress, [from, to], [0, 1], { clamp: true });
  const y = useTransform(progress, [from, to], [28, 0], { clamp: true });
  return (
    <MotionBox style={{ opacity, y }} {...props}>
      {children}
    </MotionBox>
  );
};

const HeroPortfolioC = () => {
  const reduce = useReducedMotion();
  const isDesktop = useIsDesktop();
  const L = isDesktop ? LAYOUT.desktop : LAYOUT.mobile;
  const trackRef = useRef(null);

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });
  const done = useMotionValue(1);
  const progress = reduce ? done : smooth;

  const darkMode = useColorModeValue(false, true);
  const textEnd = darkMode ? BEIGE : DARK;
  const accentEnd = darkMode ? YELLOW : GREEN;
  const accent = useColorModeValue("green", "yellow");
  const muted = useColorModeValue("blackAlpha.700", "whiteAlpha.700");
  const track = useColorModeValue("blackAlpha.200", "whiteAlpha.200");
  const stroke = useColorModeValue("rgba(11,11,11,0.07)", "rgba(245,240,230,0.08)");

  // --- Tarjeta (clip-path) y retrato ---
  const clipPath = useTransform(progress, (v) => {
    const t = easeInOut(clamp01(v / 0.6));
    const [a, b, c, d] = L.cardFrom.map((from, i) => mix(from, L.cardTo[i], t).toFixed(2));
    return `inset(${a}% ${b}% ${c}% ${d}% round ${mix(L.radius[0], L.radius[1], t).toFixed(1)}px)`;
  });
  const bustScale = useTransform(progress, [0, 0.6], L.bustScale, { clamp: true });
  const bustY = useTransform(progress, [0, 0.6], L.bustY, { clamp: true });

  // --- Nombre y claim: cambian de color al salir de la tarjeta ---
  const nameScale = useTransform(progress, [0, 0.6], L.nameScale, { clamp: true });
  const textColor = useTransform(progress, [0.28, 0.5], [BEIGE, textEnd], { clamp: true });
  const accentColor = useTransform(progress, [0.28, 0.5], [YELLOW, accentEnd], { clamp: true });

  // --- Detalles ---
  const stackX = useTransform(progress, [0, 1], ["0%", "-35%"]);
  const stackOpacity = useTransform(progress, [0.25, 0.55], [0, 1], { clamp: true });
  const hintOpacity = useTransform(progress, [0, 0.12], [1, 0], { clamp: true });
  const barScale = useTransform(progress, [0, 1], [0, 1]);

  // Si alguien llega con teclado a los CTAs antes de que estén visibles,
  // adelantamos el scroll hasta el estado final.
  const revealForFocus = () => {
    const el = trackRef.current;
    if (reduce || !el || scrollYProgress.get() > 0.85) return;
    const end = el.offsetTop + el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: end, behavior: "auto" });
  };

  return (
    <MotionConfig reducedMotion="user">
      <Box
        id="home"
        ref={trackRef}
        position="relative"
        h={reduce ? "auto" : { base: "220vh", md: "250vh" }}
      >
        <Box
          position={reduce ? "relative" : "sticky"}
          top={0}
          h="100svh"
          minH={{ base: "700px", md: "620px" }}
          overflow="hidden"
        >
          {/* Stack en contorno detrás de la tarjeta */}
          <MotionBox
            aria-hidden="true"
            position="absolute"
            top={{ base: "auto", md: "50%" }}
            bottom={{ base: "2%", md: "auto" }}
            left={0}
            whiteSpace="nowrap"
            fontFamily="heading"
            fontWeight="bold"
            fontSize={{ base: "22vw", md: "15vw" }}
            lineHeight="1"
            color="transparent"
            sx={{ WebkitTextStroke: `1px ${stroke}` }}
            style={{ x: stackX, opacity: stackOpacity, translateY: isDesktop ? "-50%" : "0%" }}
            pointerEvents="none"
          >
            {STACK.join(" · ")}
          </MotionBox>

          {/* Tarjeta verde */}
          <MotionBox
            aria-hidden="true"
            position="absolute"
            inset={0}
            bgGradient="radial(circle at 28% 30%, #3E7660 0%, green 55%, #1E3F31 100%)"
            style={{ clipPath, WebkitClipPath: clipPath }}
          >
            <Box
              position="absolute"
              inset={0}
              opacity={0.16}
              bgImage="repeating-linear-gradient(115deg, transparent 0 38px, rgba(232,213,163,0.5) 38px 39px)"
            />
          </MotionBox>

          {/* Retrato */}
          <MotionBox
            position="absolute"
            left={{ base: "12%", md: "8%" }}
            w={{ base: "76%", md: "36%" }}
            bottom={{ base: "49%", md: "7%" }}
            style={{ scale: bustScale, y: bustY, transformOrigin: "50% 100%" }}
            sx={{
              maskImage: "linear-gradient(to bottom, #000 80%, transparent 100%)",
              WebkitMaskImage: "linear-gradient(to bottom, #000 80%, transparent 100%)",
            }}
          >
            <MotionBox
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.1, ease: EASE, delay: 0.15 }}
            >
              <Image
                src={avatarBust}
                alt={AVATAR_ALT}
                w="100%"
                h="auto"
                maxH={{ base: "35svh", md: "74svh" }}
                objectFit="contain"
                objectPosition="50% 100%"
                fetchPriority="high"
                decoding="async"
                draggable={false}
              />
            </MotionBox>
          </MotionBox>

          {/* Columna de texto */}
          <Flex
            position="absolute"
            top={{ base: "53%", md: "15%" }}
            bottom={{ base: "3%", md: "7%" }}
            left={{ base: "5%", md: "53%" }}
            right="5%"
            pl={{ md: 10, xl: 14 }}
            direction="column"
            justify={{ base: "flex-start", md: "center" }}
            gap={{ base: 3, md: 6 }}
            zIndex={1}
          >
            <MotionBox style={{ scale: nameScale, transformOrigin: "0% 50%" }}>
              <Heading
                as="p"
                fontSize={{ base: "13.5vw", md: "6.4vw", xl: "min(6.6vw, 6.6rem)" }}
                lineHeight="0.92"
                letterSpacing="-0.03em"
              >
                {[FIRST_NAME, LAST_NAME].map((word, i) => (
                  <Box as="span" key={word} display="block" overflow="hidden" pb="0.04em">
                    <MotionBox
                      as="span"
                      display="block"
                      initial={{ y: "105%" }}
                      animate={{ y: "0%" }}
                      transition={{ duration: 1, ease: EASE, delay: 0.1 + i * 0.12 }}
                    >
                      <MotionSpan style={{ color: i === 0 ? textColor : accentColor }}>{word}</MotionSpan>
                    </MotionBox>
                  </Box>
                ))}
              </Heading>
            </MotionBox>

            <MotionBox
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              <MotionP style={{ color: textColor }}>
                <Text as="span" display="block" fontSize={{ base: "md", md: "lg", xl: "xl" }} fontWeight="semibold" letterSpacing="0.1em" textTransform="uppercase">
                  {CLAIM}
                </Text>
              </MotionP>
            </MotionBox>

            <ScrollReveal progress={progress} from={0.42} to={0.62}>
              <Text fontFamily="space" fontSize={{ base: "2xs", md: "sm" }} letterSpacing="0.18em" textTransform="uppercase" color={muted}>
                Especialidad · <Box as="span" color={accent} fontWeight="bold">{SPECIALTY}</Box> / {SPECIALTY_BRAND}
              </Text>
            </ScrollReveal>

            <ScrollReveal progress={progress} from={0.48} to={0.7} pt={{ base: 1, md: 2 }}>
              <Grid templateColumns="repeat(3, 1fr)" gap={{ base: 3, md: 6 }} maxW="520px">
                {STATS.map(({ value, label }) => (
                  <CountStat key={label} progress={progress} value={value} label={label} accent={accent} muted={muted} />
                ))}
              </Grid>
            </ScrollReveal>

            <ScrollReveal progress={progress} from={0.58} to={0.8} pt={{ base: 1, md: 2 }} onFocus={revealForFocus}>
              <Box display={{ base: "block", md: "none" }}>
                <HeroActions actions={ACTIONS} full />
              </Box>
              <Box display={{ base: "none", md: "block" }}>
                <HeroActions actions={ACTIONS} />
              </Box>
            </ScrollReveal>
          </Flex>

          {/* Indicador de scroll (estado inicial) */}
          {!reduce && (
            <MotionBox
              aria-hidden="true"
              position="absolute"
              bottom={{ base: "13%", md: "7%" }}
              left={{ base: "8%", md: "auto" }}
              right={{ base: "auto", md: "5%" }}
              style={{ opacity: hintOpacity }}
              color="beige"
              zIndex={2}
            >
              <Flex align="center" gap={3} fontFamily="space" fontSize="xs" letterSpacing="0.3em" textTransform="uppercase">
                Scroll
                <Box position="relative" w="1px" h="44px" bg="whiteAlpha.400" overflow="hidden">
                  <MotionBox
                    position="absolute"
                    left={0}
                    top={0}
                    w="1px"
                    h="40%"
                    bg="yellow"
                    animate={{ y: ["-100%", "260%"] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                  />
                </Box>
              </Flex>
            </MotionBox>
          )}

          {/* Barra de progreso del recorrido */}
          {!reduce && (
            <Box
              aria-hidden="true"
              position="absolute"
              right={{ base: 2, md: 6 }}
              top="30%"
              h="40%"
              w="2px"
              bg={track}
              display={{ base: "none", md: "block" }}
            >
              <MotionBox w="100%" h="100%" bg={accent} style={{ scaleY: barScale, transformOrigin: "50% 0%" }} />
            </Box>
          )}
        </Box>
      </Box>
    </MotionConfig>
  );
};

export default HeroPortfolioC;
