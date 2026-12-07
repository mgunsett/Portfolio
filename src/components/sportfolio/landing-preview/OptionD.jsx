import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { useRef, useState } from "react";
import { AnimatePresence, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import SectionShell from "./SectionShell";
import { moduleById } from "./modules";
import { useLpTokens } from "./useLpTokens";

/**
 * Opción D · Despiece (animación de scroll)
 *
 * La sección se fija en pantalla y el scroll "desarma" la landing de Ronaldo
 * Martínez: primero se ve plana, como en una pantalla; después gira a vista
 * isométrica y las capas (una por módulo) se separan en el aire. Al seguir
 * scrolleando, cada capa se levanta por turno y a la izquierda se cuenta qué es.
 *
 * Con prefers-reduced-motion no hay pin: la pila queda desarmada y quieta, y
 * la lista se lee como una lista normal.
 */
const LAYER_IDS = ["portada", "estadisticas", "clubes", "videos", "galeria", "contacto"];
const LAYERS = LAYER_IDS.map(moduleById);
const N = LAYERS.length;

// Tramos del progreso de scroll (0 → 1 a lo largo de la pista)
const P_TILT = [0.04, 0.2];
const P_SPLIT = [0.14, 0.36];
const P_WALK = [0.4, 0.94];

const Layer = ({ layer, index, split, walk, gap, lift, reduced }) => {
  // La portada queda arriba de todo; el resto, debajo en orden. La pila se
  // reparte simétrica alrededor del centro para no "subirse" al separarse.
  const base = ((N - 1) / 2 - index) * gap;
  const near = useTransform(walk, (a) => Math.max(0, 1 - Math.abs(a - index)));
  const z = useTransform([split, near], ([s, n]) => base * s + n * lift);
  // Mientras se recorre: la capa activa a pleno, las de abajo en penumbra y las
  // de arriba casi transparentes, para que no tapen a la activa.
  const opacity = useTransform([split, walk, near], ([s, a, n]) => {
    if (a < 0) return 1 - Math.min(1, s) * 0.5 * (index === 0 ? 0 : 1);
    const rest = index < a ? 0.08 : 0.3;
    return rest + (1 - rest) * n;
  });
  const tag = useTransform(split, [0.4, 1], [0, 1]);

  return (
    <MotionBox
      position="absolute"
      inset={0}
      style={reduced ? { transform: `translateZ(${base}px)` } : { z, opacity }}
      sx={{ transformStyle: "preserve-3d" }}
    >
      <Box
        position="absolute"
        inset={0}
        borderRadius="10px"
        overflow="hidden"
        border="1px solid"
        borderColor="whiteAlpha.300"
        bg="#050B14"
        boxShadow="0 30px 60px rgba(0,0,0,0.55)"
      >
        <Image src={layer.img} alt={layer.alt} w="100%" h="100%" objectFit="cover" objectPosition="top" draggable={false} loading="lazy" />
      </Box>
      {/* Etiqueta pegada al borde de la capa: rota con ella, como un despiece técnico */}
      <MotionBox
        position="absolute"
        right="-10px"
        top="12%"
        style={reduced ? undefined : { opacity: tag }}
        transform="translateX(100%)"
        display="flex"
        alignItems="center"
        gap={2}
        aria-hidden="true"
      >
        <Box w="28px" h="1px" bg="yellow" />
        <Text
          whiteSpace="nowrap"
          fontFamily="space"
          fontSize={{ base: "10px", md: "xs" }}
          fontWeight="bold"
          letterSpacing="0.15em"
          textTransform="uppercase"
          color="beige"
          bg="rgba(11,11,11,0.85)"
          px={2}
          py={0.5}
          borderRadius="sm"
        >
          {String(index + 1).padStart(2, "0")} {layer.label}
        </Text>
      </MotionBox>
    </MotionBox>
  );
};

const Exploded = ({ progress, reduced, w, gap, lift }) => {
  const rotX = useTransform(progress, P_TILT, [0, 56]);
  const rotZ = useTransform(progress, P_TILT, [0, -38]);
  const split = useTransform(progress, P_SPLIT, [0, 1]);
  const walk = useTransform(progress, [P_WALK[0] - 0.02, ...P_WALK], [-1, 0, N - 1]);
  const scale = useTransform(progress, P_TILT, [1, 0.86]);

  return (
    <Box w={w} sx={{ aspectRatio: "16 / 10", perspective: "2400px" }} position="relative">
      <MotionBox
        position="absolute"
        inset={0}
        sx={{ transformStyle: "preserve-3d" }}
        style={reduced ? { transform: "rotateX(56deg) rotateZ(-38deg) scale(0.86)" } : { rotateX: rotX, rotateZ: rotZ, scale }}
      >
        {/* Orden inverso en el DOM: con las capas juntas, la portada queda visible arriba */}
        {[...LAYERS].reverse().map((l) => (
          <Layer key={l.id} layer={l} index={LAYERS.indexOf(l)} split={split} walk={walk} gap={gap} lift={lift} reduced={reduced} />
        ))}
      </MotionBox>
    </Box>
  );
};

const Caption = ({ active, tokens, reduced, align = "left" }) => {
  const layer = active >= 0 ? LAYERS[active] : null;
  return (
    <Box minH={{ base: "112px", lg: "170px" }} aria-live="polite" textAlign={align}>
      <AnimatePresence mode="wait" initial={false}>
        <MotionBox
          key={layer ? layer.id : "intro"}
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, y: -12 }}
          transition={{ duration: 0.3 }}
        >
          {layer ? (
            <>
              <Text fontFamily="space" fontSize="xs" letterSpacing="0.2em" textTransform="uppercase" color={tokens.accent} mb={2}>
                Capa {String(active + 1).padStart(2, "0")} / {String(N).padStart(2, "0")} · {layer.label}
              </Text>
              <Text fontWeight="bold" fontSize={{ base: "xl", lg: "2xl" }} textTransform="uppercase" lineHeight="1.05" mb={2}>
                {layer.title}
              </Text>
              <Text fontFamily="space" fontSize="sm" color={tokens.muted} lineHeight="1.6" maxW="34ch" mx={align === "center" ? "auto" : 0}>
                {layer.text}
              </Text>
            </>
          ) : (
            <>
              <Text fontFamily="space" fontSize="xs" letterSpacing="0.2em" textTransform="uppercase" color={tokens.accent} mb={2}>
                ronaldomartinez.com
              </Text>
              <Text fontWeight="bold" fontSize={{ base: "xl", lg: "2xl" }} textTransform="uppercase" lineHeight="1.05" mb={2}>
                Una página. Seis capas.
              </Text>
              <Text fontFamily="space" fontSize="sm" color={tokens.muted} lineHeight="1.6" maxW="34ch" mx={align === "center" ? "auto" : 0}>
                Seguí scrolleando y la landing se desarma en los módulos que la componen.
              </Text>
            </>
          )}
        </MotionBox>
      </AnimatePresence>
    </Box>
  );
};

const Rail = ({ active, progress, tokens }) => (
  <Flex direction="column" gap={2.5} mt={8}>
    {LAYERS.map((l, i) => {
      const on = i === active;
      return (
        <Flex key={l.id} align="center" gap={3}>
          <Box h="2px" w={on ? "36px" : "14px"} bg={on ? tokens.accent : tokens.line} transition="all 0.35s" />
          <Text fontFamily="space" fontSize="xs" letterSpacing="0.15em" textTransform="uppercase" color={on ? tokens.accent : tokens.dim} transition="color 0.35s">
            {String(i + 1).padStart(2, "0")} {l.label}
          </Text>
        </Flex>
      );
    })}
    <Box mt={4} h="2px" w="180px" bg={tokens.line} position="relative" overflow="hidden" aria-hidden="true">
      <MotionBox position="absolute" inset={0} bg={tokens.accent} style={{ scaleX: progress, transformOrigin: "left" }} />
    </Box>
  </Flex>
);

const OptionD = () => {
  const reduced = useReducedMotion();
  const tokens = useLpTokens();
  const trackRef = useRef(null);
  const [active, setActive] = useState(-1);

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.5 });
  const walk = useTransform(progress, P_WALK, [0, N - 1]);

  useMotionValueEvent(progress, "change", (p) => {
    const next = p < P_WALK[0] - 0.02 ? -1 : Math.round(walk.get());
    if (next !== active) setActive(next);
  });

  return (
    <SectionShell subtitle="Scrolleá y mirá cómo está hecha por dentro la landing de Ronaldo Martínez: capa por capa, cada módulo que la compone.">
      <Box ref={trackRef} position="relative" h={reduced ? "auto" : { base: "360vh", lg: "420vh" }} mt={{ base: 4, lg: 6 }}>
        <Box
          position={reduced ? "relative" : "sticky"}
          top={0}
          h={reduced ? "auto" : "100vh"}
          pt={{ base: "64px", md: "60px" }}
          display="flex"
          alignItems="center"
          overflow={{ base: "hidden", lg: "visible" }}
        >
          <Grid
            w="100%"
            templateColumns={{ base: "1fr", lg: "300px minmax(0, 1fr)" }}
            gap={{ base: 2, lg: 10 }}
            alignItems="center"
            py={reduced ? 10 : 0}
          >
            <Box order={{ base: 1, lg: 0 }} px={{ base: 0, lg: 0 }}>
              <Box display={{ base: "none", lg: "block" }}>
                <Caption active={active} tokens={tokens} reduced={reduced} />
                <Rail active={active} progress={progress} tokens={tokens} />
              </Box>
              <Box display={{ base: "block", lg: "none" }}>
                <Caption active={active} tokens={tokens} reduced={reduced} align="center" />
              </Box>
            </Box>

            <Flex justify="center" align="center" position="relative" order={{ base: 0, lg: 1 }} minH={{ base: "52vh", lg: "auto" }}>
              <Box position="absolute" top="50%" left="50%" w="70%" h="70%" transform="translate(-50%,-50%)" bg="green" opacity={0.35} filter="blur(110px)" borderRadius="full" pointerEvents="none" />
              <Box display={{ base: "none", lg: "block" }}>
                <Exploded progress={progress} reduced={reduced} w="min(620px, 44vw)" gap={95} lift={80} />
              </Box>
              <Box display={{ base: "block", lg: "none" }} mr="56px">
                <Exploded progress={progress} reduced={reduced} w="min(250px, 62vw)" gap={42} lift={40} />
              </Box>
            </Flex>
          </Grid>
        </Box>
      </Box>
    </SectionShell>
  );
};

export default OptionD;
