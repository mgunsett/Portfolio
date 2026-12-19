import { Box, Flex, Grid, Image, Text, chakra } from "@chakra-ui/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { animate, useInView, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { MotionBox } from "../ui/Motion";
import SectionShell from "./landing-preview/SectionShell";
import { FULL, IMAGES, PLAYER, moduleById } from "./landing-preview/modules";
import { useLpTokens } from "./landing-preview/useLpTokens";

const PlainButton = chakra("button");

/**
 * Sección 01 · Así se ve una landing (Vitrina)
 *
 * Un celular al centro con la landing real de Ronaldo Martínez scrolleando
 * sola, y a los costados dos columnas de módulos que suben y bajan en loop.
 * Pasar el mouse (o el foco) por un módulo frena todo y lleva el celular
 * directo a esa sección: la vitrina se usa, no solo se mira.
 *
 * En mobile: celular arriba y una tira horizontal de módulos tocables.
 * Con prefers-reduced-motion: nada se mueve solo; tocar un módulo igual
 * lleva el celular a esa sección (sin animación).
 */
const IDS = ["portada", "estadisticas", "clubes", "videos", "galeria", "prensa", "contacto"];
const MODS = IDS.map(moduleById);
const LEFT = MODS.filter((_, i) => i % 2 === 0);
const RIGHT = MODS.filter((_, i) => i % 2 === 1);
const SCREEN_H = 844;
const MAX = FULL.mobile.h - SCREEN_H;
const offsetOf = (id) => Math.min(Math.max(0, (FULL.mobile.offsets[id] ?? 0) - 24), MAX);
const AUTOSCROLL_PX_S = 120;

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

/** Celular con la página completa adentro; `y` en px de diseño (390 de ancho). */
const Phone = ({ y, focusLabel, ...props }) => {
  const [ref, w] = useWidth();
  const negY = useTransform(y, (v) => -v);
  return (
    <Box position="relative" {...props}>
      <Box bg="green" p="8px" borderRadius="40px" boxShadow="0 40px 90px rgba(0,0,0,0.6), inset 0 0 0 1px rgba(255,255,255,0.15)">
        <Box
          ref={ref}
          position="relative"
          overflow="hidden"
          borderRadius="32px"
          bg="#050B14"
          sx={{ aspectRatio: `${FULL.mobile.w} / ${SCREEN_H}` }}
          role="img"
          aria-label={`Landing de ${PLAYER.name} en un celular${focusLabel ? `, mostrando ${focusLabel}` : ""}`}
        >
          <Box position="absolute" top={0} left={0} style={{ transform: `scale(${w / FULL.mobile.w || 0})`, transformOrigin: "0 0" }}>
            <MotionBox style={{ y: negY }}>
              <Box as="img" src={IMAGES.fullMobile} alt="" w={`${FULL.mobile.w}px`} h={`${FULL.mobile.h}px`} maxW="none" display="block" loading="lazy" decoding="async" draggable={false} />
            </MotionBox>
          </Box>
          <Box position="absolute" top="1.6%" left="50%" transform="translateX(-50%)" w="30%" h="3.4%" bg="black" borderRadius="full" />
        </Box>
      </Box>
      <Flex
        position="absolute"
        top="-14px"
        left="50%"
        transform="translateX(-50%)"
        align="center"
        gap={2}
        px={3}
        py={1}
        borderRadius="full"
        bg="rgba(11,11,11,0.9)"
        border="1px solid"
        borderColor="whiteAlpha.300"
        fontFamily="space"
        fontSize="11px"
        letterSpacing="0.12em"
        color="beige"
        whiteSpace="nowrap"
        aria-hidden="true"
      >
        <Box w="6px" h="6px" borderRadius="full" bg="#3FBF7F" />
        {PLAYER.domain}
      </Flex>
    </Box>
  );
};

const ModuleCard = ({ m, onFocusModule, active, compact, tokens, ...rest }) => (
  <PlainButton
    {...rest}
    onMouseEnter={() => onFocusModule(m.id)}
    onFocus={() => onFocusModule(m.id)}
    onClick={() => onFocusModule(m.id, true)}
    aria-label={`Ver ${m.label} en el celular`}
    aria-pressed={active}
    display="block"
    w="100%"
    textAlign="left"
    bg="surface"
    color="beige"
    border="1px solid"
    borderColor={active ? "yellow" : "whiteAlpha.200"}
    borderRadius="xl"
    overflow="hidden"
    transition="border-color 0.3s, transform 0.3s"
    _hover={{ transform: "scale(1.02)" }}
    _focusVisible={{ outline: "2px solid", outlineColor: tokens.accent, outlineOffset: "3px" }}
    flexShrink={0}
  >
    <Box h={compact ? "110px" : "150px"} bg="#050B14" overflow="hidden">
      <Image src={m.img} alt="" w="100%" h="100%" objectFit="cover" objectPosition="top" loading="lazy" draggable={false} />
    </Box>
    <Box px={4} py={3}>
      <Text fontFamily="space" fontSize="10px" letterSpacing="0.2em" textTransform="uppercase" color="yellow">
        {m.label}
      </Text>
      <Text fontWeight="bold" fontSize={compact ? "sm" : "md"} textTransform="uppercase" lineHeight="1.2" mt={1}>
        {m.title}
      </Text>
    </Box>
  </PlainButton>
);

/** Columna en loop vertical. `dir` 1 sube, -1 baja. Se frena con hover. */
const Column = ({ items, dir, paused, reduced, focus, ...cardProps }) => (
  <Box
    h="640px"
    overflow="hidden"
    position="relative"
    sx={{ maskImage: "linear-gradient(to bottom, transparent, #000 12%, #000 88%, transparent)" }}
  >
    <Flex
      direction="column"
      gap={4}
      sx={
        reduced
          ? undefined
          : {
              animation: `${dir > 0 ? "lpEUp" : "lpEDown"} 32s linear infinite`,
              animationPlayState: paused ? "paused" : "running",
            }
      }
    >
      {[...items, ...items].map((m, i) => (
        <Box key={`${m.id}-${i}`} aria-hidden={i >= items.length ? "true" : undefined}>
          <ModuleCard m={m} {...cardProps} active={focus === m.id} tabIndex={i >= items.length ? -1 : undefined} />
        </Box>
      ))}
    </Flex>
  </Box>
);

const LandingPreview = () => {
  const reduced = useReducedMotion();
  const tokens = useLpTokens();
  const wrapRef = useRef(null);
  const inView = useInView(wrapRef, { amount: 0.3 });
  const y = useMotionValue(0);
  const [focus, setFocus] = useState(null);
  const [paused, setPaused] = useState(false);
  const resumeRef = useRef(null);

  // Autoscroll del celular cuando no hay foco: baja hasta el final, vuelve arriba y repite.
  useEffect(() => {
    if (reduced || focus || !inView) return undefined;
    let ctrl;
    let cancelled = false;
    const run = async () => {
      while (!cancelled) {
        const from = y.get();
        ctrl = animate(y, MAX, { duration: Math.max(0.5, (MAX - from) / AUTOSCROLL_PX_S), ease: "linear" });
        await ctrl;
        if (cancelled) break;
        await new Promise((r) => setTimeout(r, 1200));
        if (cancelled) break;
        ctrl = animate(y, 0, { duration: 1.2, ease: [0.22, 1, 0.36, 1] });
        await ctrl;
        await new Promise((r) => setTimeout(r, 800));
      }
    };
    run();
    return () => {
      cancelled = true;
      ctrl?.stop();
    };
  }, [focus, inView, reduced, y]);

  const focusModule = (id) => {
    clearTimeout(resumeRef.current);
    setFocus(id);
    setPaused(true);
    if (reduced) y.set(offsetOf(id));
    else animate(y, offsetOf(id), { duration: 0.8, ease: [0.22, 1, 0.36, 1] });
  };

  const release = () => {
    clearTimeout(resumeRef.current);
    resumeRef.current = setTimeout(() => {
      setFocus(null);
      setPaused(false);
    }, 2500);
  };

  useEffect(() => () => clearTimeout(resumeRef.current), []);

  const focusLabel = focus ? moduleById(focus).label : null;
  const cardProps = { onFocusModule: focusModule, tokens };

  return (
    <SectionShell subtitle="La landing real de Ronaldo Martínez, en vidriera. Pasá el mouse por cualquier módulo y el celular te lleva directo a esa parte.">
      <Box
        ref={wrapRef}
        mt={{ base: 10, md: 14 }}
        sx={{
          "@keyframes lpEUp": { from: { transform: "translateY(0)" }, to: { transform: "translateY(calc(-50% - 8px))" } },
          "@keyframes lpEDown": { from: { transform: "translateY(calc(-50% - 8px))" }, to: { transform: "translateY(0)" } },
          "@keyframes lpEX": { from: { transform: "translateX(0)" }, to: { transform: "translateX(calc(-50% - 6px))" } },
        }}
      >
        {/* Desktop */}
        <Grid
          display={{ base: "none", lg: "grid" }}
          templateColumns="minmax(0, 1fr) 320px minmax(0, 1fr)"
          gap={10}
          alignItems="center"
          onMouseLeave={release}
          onBlur={release}
        >
          <Column items={LEFT} dir={1} paused={paused} reduced={reduced} focus={focus} {...cardProps} />
          <MotionBox
            position="relative"
            initial={reduced ? false : { opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <Box position="absolute" inset="-10%" bg="green" opacity={0.4} filter="blur(90px)" borderRadius="full" pointerEvents="none" />
            <Phone y={y} focusLabel={focusLabel} />
            <Text mt={6} textAlign="center" fontFamily="space" fontSize="xs" letterSpacing="0.2em" textTransform="uppercase" color={tokens.dim} aria-live="polite">
              {focusLabel ? `Viendo · ${focusLabel}` : "Scroll automático"}
            </Text>
          </MotionBox>
          <Column items={RIGHT} dir={-1} paused={paused} reduced={reduced} focus={focus} {...cardProps} />
        </Grid>

        {/* Mobile / tablet */}
        <Flex display={{ base: "flex", lg: "none" }} direction="column" align="center" gap={6}>
          <Box position="relative" w="min(260px, 68vw)">
            <Box position="absolute" inset="-10%" bg="green" opacity={0.4} filter="blur(70px)" borderRadius="full" pointerEvents="none" />
            <Phone y={y} focusLabel={focusLabel} />
          </Box>
          <Text fontFamily="space" fontSize="xs" letterSpacing="0.2em" textTransform="uppercase" color={tokens.dim} aria-live="polite">
            {focusLabel ? `Viendo · ${focusLabel}` : "Tocá un módulo"}
          </Text>
          <Box w="100vw" overflowX="auto" px={6} sx={{ scrollbarWidth: "none", "&::-webkit-scrollbar": { display: "none" } }}>
            <Flex gap={3} w="max-content" pb={2}>
              {MODS.map((m) => (
                <Box key={m.id} w="200px">
                  <ModuleCard m={m} {...cardProps} active={focus === m.id} compact />
                </Box>
              ))}
            </Flex>
          </Box>
        </Flex>
      </Box>
    </SectionShell>
  );
};

export default LandingPreview;
