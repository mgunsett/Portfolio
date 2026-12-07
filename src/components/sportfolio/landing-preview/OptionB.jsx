import { Box, Flex, Grid, Text, chakra } from "@chakra-ui/react";
import { useLayoutEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import SectionShell from "./SectionShell";
import { FULL, IMAGES, moduleById } from "./modules";
import { useLpTokens } from "./useLpTokens";


const PlainButton = chakra("button");

/**
 * Opción B · En vivo
 *
 * La sección se "pega" a la pantalla y el scroll del usuario scrollea la
 * landing adentro de la notebook y del celular a la vez. A la izquierda, cada
 * módulo se enciende cuando pasa por la pantalla. En mobile queda solo el
 * celular (que ya es, en sí mismo, la feature "versión mobile").
 *
 * Con prefers-reduced-motion no hay pin ni scroll ligado: los dispositivos
 * quedan quietos y la lista funciona como selector que salta de módulo.
 */
const FEATURE_IDS = ["portada", "estadisticas", "clubes", "videos", "galeria", "prensa", "contacto"];
const FEATURES = FEATURE_IDS.map(moduleById);

const DESKTOP_W = FULL.desktop.w;
const MOBILE_W = FULL.mobile.w;
const DESKTOP_SCREEN_H = 800;
const MOBILE_SCREEN_H = 844;
const D_OFF = FEATURE_IDS.map((id) => FULL.desktop.offsets[id]);
const M_OFF = FEATURE_IDS.map((id) => FULL.mobile.offsets[id]);
const D_MAX = FULL.desktop.h - DESKTOP_SCREEN_H;
const M_MAX = FULL.mobile.h - MOBILE_SCREEN_H;

// Mapa por tramos desktop → mobile: cada módulo llega a la vez a las dos pantallas.
const MAP_IN = [...D_OFF.filter((o) => o < D_MAX), D_MAX];
const MAP_OUT = MAP_IN.map((o, i) => (i === MAP_IN.length - 1 ? M_MAX : Math.min(M_OFF[i], M_MAX)));

/** Página completa real (captura) a su ancho de diseño. */
const FullPage = ({ src, w, h }) => (
  <Box as="img" src={src} alt="" w={`${w}px`} h={`${h}px`} maxW="none" display="block" draggable={false} loading="lazy" />
);

const HOLD = 0.05; // un respiro al principio y al final del pin

/** Ancho de un elemento, para escalar la landing de 1280/390 px a la pantalla real. */
const useWidth = () => {
  const ref = useRef(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    if (!ref.current) return undefined;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
};

const Laptop = ({ y }) => {
  const [ref, w] = useWidth();
  const laptopY = useTransform(y, (v) => -v);
  return (
    <Box>
      <Box bg="#151515" border="1px solid" borderColor="whiteAlpha.300" borderRadius="18px" p="1.4%" boxShadow="0 40px 90px rgba(0,0,0,0.55)">
        <Box ref={ref} position="relative" overflow="hidden" borderRadius="6px" bg="#050B14" sx={{ aspectRatio: `${DESKTOP_W} / ${DESKTOP_SCREEN_H}` }}>
          <Box position="absolute" top={0} left={0} style={{ transform: `scale(${w / DESKTOP_W || 0})`, transformOrigin: "0 0" }}>
            <MotionBox style={{ y: laptopY }}>
              <FullPage src={IMAGES.fullDesktop} w={DESKTOP_W} h={FULL.desktop.h} />
            </MotionBox>
          </Box>
        </Box>
      </Box>
      <Box h="14px" mx="-6%" bgGradient="linear(to-b, #4a4a4a, #1d1d1d)" borderBottomRadius="14px" position="relative">
        <Box position="absolute" top={0} left="50%" transform="translateX(-50%)" w="14%" h="5px" bg="#2b2b2b" borderBottomRadius="6px" />
      </Box>
    </Box>
  );
};

const Phone = ({ y, ...props }) => {
  const [ref, w] = useWidth();
  const phoneY = useTransform(y, MAP_IN, MAP_OUT.map((v) => -v), { clamp: true });
  return (
    <Box
      bg="green"
      p="7px"
      borderRadius="34px"
      boxShadow="0 30px 70px rgba(0,0,0,0.6), inset 0 0 0 1px rgba(255,255,255,0.15)"
      {...props}
    >
      <Box ref={ref} position="relative" overflow="hidden" borderRadius="27px" bg="#050B14" w="100%" sx={{ aspectRatio: `${MOBILE_W} / ${MOBILE_SCREEN_H}` }}>
        <Box position="absolute" top={0} left={0} style={{ transform: `scale(${w / MOBILE_W || 0})`, transformOrigin: "0 0" }}>
          <MotionBox style={{ y: phoneY }}>
            <FullPage src={IMAGES.fullMobile} w={MOBILE_W} h={FULL.mobile.h} />
          </MotionBox>
        </Box>
        {/* Isla del celular */}
        <Box position="absolute" top="1.6%" left="50%" transform="translateX(-50%)" w="30%" h="3.2%" bg="black" borderRadius="full" />
      </Box>
    </Box>
  );
};

const FeatureList = ({ active, onJump, progress, tokens }) => (
  <Box position="relative" pl={6}>
    <Box position="absolute" left={0} top={2} bottom={2} w="2px" bg={tokens.line} />
    <MotionBox
      position="absolute"
      left={0}
      top={2}
      bottom={2}
      w="2px"
      bg={tokens.accent}
      style={{ scaleY: progress, transformOrigin: "top" }}
    />
    <Box as="ol" listStyleType="none" aria-label="Módulos de la landing">
      {FEATURES.map((f, i) => {
        const on = i === active;
        return (
          <Box as="li" key={f.id}>
            <PlainButton
              onClick={() => onJump(i)}
              aria-current={on ? "step" : undefined}
              w="100%"
              minH="44px"
              display="flex"
              alignItems="center"
              gap={3}
              textAlign="left"
              py={2}
              borderRadius="md"
              _focusVisible={{ outline: "2px solid", outlineColor: tokens.accent, outlineOffset: "2px" }}
            >
              <Box
                w="8px"
                h="8px"
                borderRadius="full"
                bg={on ? tokens.accent : "transparent"}
                border="1px solid"
                borderColor={on ? tokens.accent : tokens.dim}
                boxShadow={on ? "0 0 0 5px rgba(232,213,163,0.15)" : "none"}
                transition="all 0.3s"
                ml="-29px"
                mr="13px"
                flexShrink={0}
              />
              <Text fontFamily="space" fontSize="xs" color={on ? tokens.accent : tokens.dim} w="22px">
                {String(i + 1).padStart(2, "0")}
              </Text>
              <Text
                fontWeight="bold"
                textTransform="uppercase"
                letterSpacing="wide"
                fontSize={on ? "xl" : "md"}
                color={on ? undefined : tokens.dim}
                transition="font-size 0.3s, color 0.3s"
              >
                {f.label}
              </Text>
            </PlainButton>
          </Box>
        );
      })}
    </Box>
  </Box>
);

const ActiveCaption = ({ feature, index, tokens, reduced, align = "left" }) => (
  <Box minH={{ base: "96px", lg: "120px" }} position="relative" aria-live="polite" textAlign={align}>
    <AnimatePresence mode="wait" initial={false}>
      <MotionBox
        key={feature.id}
        initial={reduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduced ? undefined : { opacity: 0, y: -10 }}
        transition={{ duration: 0.3 }}
      >
        <Text fontFamily="space" fontSize="xs" letterSpacing="0.2em" textTransform="uppercase" color={tokens.accent} mb={1}>
          {String(index + 1).padStart(2, "0")} · {feature.label}
        </Text>
        <Text fontWeight="bold" fontSize={{ base: "lg", lg: "xl" }} mb={1}>
          {feature.title}
        </Text>
        <Text fontFamily="space" fontSize="sm" color={tokens.muted} lineHeight="1.55" maxW="34ch" mx={align === "center" ? "auto" : 0}>
          {feature.text}
        </Text>
      </MotionBox>
    </AnimatePresence>
  </Box>
);

const OptionB = () => {
  const reduced = useReducedMotion();
  const tokens = useLpTokens();
  const trackRef = useRef(null);
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const driven = useTransform(scrollYProgress, [HOLD, 1 - HOLD], [0, D_MAX], { clamp: true });
  const smooth = useSpring(driven, { stiffness: 140, damping: 28, mass: 0.6 });
  const manual = useMotionValue(0);
  const y = reduced ? manual : smooth;
  const progress = useTransform(y, [0, D_MAX], [0, 1]);

  useMotionValueEvent(y, "change", (v) => {
    const probe = v + DESKTOP_SCREEN_H * 0.45;
    let idx = 0;
    D_OFF.forEach((o, i) => {
      if (o <= probe) idx = i;
    });
    const next = Math.min(idx, FEATURES.length - 1);
    if (next !== active) setActive(next);
  });

  const jump = (i) => {
    const target = Math.min(D_OFF[i], D_MAX);
    if (reduced) {
      manual.set(target);
      setActive(i);
      return;
    }
    const track = trackRef.current;
    if (!track) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const travel = track.offsetHeight - window.innerHeight;
    const p = HOLD + (target / D_MAX) * (1 - 2 * HOLD);
    window.scrollTo({ top: top + p * travel + 2, behavior: "smooth" });
  };

  const feature = FEATURES[active];

  return (
    <SectionShell subtitle="Scrolleá: así se recorre la landing real de Ronaldo Martínez, en la compu y en el celular. Cada módulo se enciende cuando aparece.">
      <Box ref={trackRef} position="relative" h={reduced ? "auto" : { base: "320vh", lg: "340vh" }} mt={{ base: 4, lg: 6 }}>
        <Box
          position={reduced ? "relative" : "sticky"}
          top={0}
          h={reduced ? "auto" : "100vh"}
          pt={{ base: "64px", md: "60px" }}
          display="flex"
          alignItems="center"
        >
          {/* Desktop: lista + notebook + celular */}
          <Grid
            display={{ base: "none", lg: "grid" }}
            w="100%"
            templateColumns="260px minmax(0, 1fr)"
            gap={14}
            alignItems="center"
            py={reduced ? 10 : 0}
          >
            <Box>
              <FeatureList active={active} onJump={jump} progress={progress} tokens={tokens} />
              <Box mt={8} pl={6}>
                <ActiveCaption feature={feature} index={active} tokens={tokens} reduced={reduced} />
              </Box>
            </Box>
            <Box position="relative" pr="12%" pb="4%">
              <Box position="absolute" top="45%" left="45%" w="70%" h="70%" transform="translate(-50%,-50%)" bg="green" opacity={0.35} filter="blur(110px)" borderRadius="full" pointerEvents="none" />
              <Box position="relative">
                <Laptop y={y} />
              </Box>
              <Phone y={y} position="absolute" right={0} bottom={0} w="24%" />
              <Flex
                position="absolute"
                right="26%"
                bottom="-2%"
                align="center"
                gap={2}
                fontFamily="space"
                fontSize="xs"
                letterSpacing="0.15em"
                textTransform="uppercase"
                color={tokens.muted}
              >
                <Box w="24px" h="1px" bg={tokens.accent} />
                Versión mobile incluida
              </Flex>
            </Box>
          </Grid>

          {/* Mobile / tablet: solo el celular, con el módulo activo arriba */}
          <Flex display={{ base: "flex", lg: "none" }} direction="column" align="center" w="100%" gap={5} py={reduced ? 8 : 0}>
            <ActiveCaption feature={feature} index={active} tokens={tokens} reduced={reduced} align="center" />
            <Box position="relative">
              <Box position="absolute" inset="10%" bg="green" opacity={0.4} filter="blur(70px)" borderRadius="full" pointerEvents="none" />
              <Phone y={y} position="relative" w="min(calc((100vh - 330px) * 0.47), 280px)" minW="200px" />
            </Box>
            <Flex gap={1} role="group" aria-label="Ir a un módulo">
              {FEATURES.map((f, i) => (
                <PlainButton
                  key={f.id}
                  onClick={() => jump(i)}
                  aria-label={f.label}
                  aria-current={i === active ? "step" : undefined}
                  w="44px"
                  h="44px"
                  display="grid"
                  placeItems="center"
                  _focusVisible={{ outline: "2px solid", outlineColor: tokens.accent, borderRadius: "md" }}
                >
                  <Box
                    w={i === active ? "22px" : "8px"}
                    h="8px"
                    borderRadius="full"
                    bg={i === active ? tokens.accent : tokens.dim}
                    transition="all 0.3s"
                  />
                </PlainButton>
              ))}
            </Flex>
          </Flex>
        </Box>
      </Box>
    </SectionShell>
  );
};

export default OptionB;
