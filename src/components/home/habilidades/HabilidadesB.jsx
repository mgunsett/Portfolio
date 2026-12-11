import { useLayoutEffect, useRef } from "react";
import { Box, Flex, Image, Text, useBreakpointValue, useColorModeValue } from "@chakra-ui/react";
import { MotionConfig, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import HabilidadesHeader from "./HabilidadesHeader";
import { EASE, GROUPS, LEAD, TOTAL } from "./habilidadesContent";

/**
 * Opción B · "Carril".
 *
 * En desktop la sección se fija y el scroll vertical desplaza un carril
 * horizontal: primero el título, después un panel por grupo. Cada panel tiene
 * el número del grupo en grande y la lista de herramientas como filas
 * (ícono · nombre · para qué). Abajo, un índice con los 4 grupos y una barra
 * de progreso que acompaña el scroll; el número de fondo se mueve más lento
 * (parallax).
 *
 * En mobile, tablet o con prefers-reduced-motion no hay carril: los paneles se
 * apilan en vertical y entran con un fade. El contenido es el mismo.
 */

const PANEL_W = { lg: "560px", xl: "620px" };

const ItemRow = ({ item, i, line, muted, accent }) => (
  <Flex
    as="li"
    align="center"
    gap={{ base: 3, md: 4 }}
    py={{ base: 3, md: 3.5 }}
    borderTop={i ? "1px solid" : "none"}
    borderColor={line}
  >
    <Flex w={{ base: "44px", md: "48px" }} h={{ base: "44px", md: "48px" }} align="center" justify="center" flexShrink={0}>
      <Image src={item.icon} alt="" maxW="100%" maxH="100%" objectFit="contain" decoding="async" />
    </Flex>
    <Flex flex="1" minW={0} direction={{ base: "column", md: "row" }} align={{ base: "flex-start", md: "center" }} gap={{ base: 0.5, md: 4 }}>
      <Text fontFamily="space" fontWeight="600" fontSize={{ base: "lg", md: "xl" }} lineHeight="1.15" flex="1" minW={0}>
        {item.name}
      </Text>
      <Text fontFamily="space" fontSize={{ base: "sm", md: "sm" }} color={muted} textAlign={{ base: "left", md: "right" }} maxW={{ md: "13rem" }} lineHeight="1.3">
        <Box as="span" color={accent} aria-hidden="true" mr={1.5} display={{ base: "none", md: "inline" }}>→</Box>
        {item.use}
      </Text>
    </Flex>
  </Flex>
);

const GroupPanel = ({ group, index, progress, pinned, colors }) => {
  // Parallax del número de fondo: se mueve un poco más lento que el carril.
  const center = (index + 1) / (GROUPS.length + 0.5);
  const x = useTransform(progress, [center - 0.45, center + 0.45], [120, -120]);

  return (
    <MotionBox
      as="article"
      data-panel={index}
      aria-labelledby={`hab-b-${group.id}`}
      position="relative"
      flexShrink={0}
      w={pinned ? PANEL_W : "100%"}
      h={pinned ? "min(640px, calc(100vh - 220px))" : "auto"}
      borderRadius={{ base: "2xl", md: "3xl" }}
      bg={index === 0 ? "green" : colors.panel}
      color={index === 0 ? "beige" : undefined}
      border="1px solid"
      borderColor={index === 0 ? "transparent" : colors.border}
      p={{ base: 5, md: 8 }}
      overflow="hidden"
      display="flex"
      flexDirection="column"
      initial={pinned ? false : { opacity: 0, y: 40 }}
      whileInView={pinned ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, ease: EASE }}
    >
      <MotionBox
        aria-hidden="true"
        display={{ base: "none", md: "block" }}
        position="absolute"
        right={{ base: "-0.08em", md: "-0.06em" }}
        top={{ base: "-0.2em", md: "-0.22em" }}
        fontFamily="heading"
        fontWeight="800"
        fontSize={{ base: "8rem", md: "12rem" }}
        lineHeight="1"
        color="transparent"
        pointerEvents="none"
        userSelect="none"
        sx={{ WebkitTextStroke: `1.5px ${index === 0 ? "rgba(232,213,163,0.25)" : colors.stroke}` }}
        style={pinned ? { x } : undefined}
      >
        0{index + 1}
      </MotionBox>

      <Box position="relative" mb={{ base: 4, md: 6 }}>
        <Text fontFamily="mono" fontSize="xs" letterSpacing="0.15em" color={index === 0 ? "yellow" : colors.accent} mb={3}>
          0{index + 1} / 0{GROUPS.length} · {group.items.length} herramientas
        </Text>
        <Text
          as="h3"
          id={`hab-b-${group.id}`}
          fontFamily="heading"
          fontWeight="700"
          textTransform="uppercase"
          fontSize={{ base: "3xl", md: "5xl" }}
          lineHeight="0.95"
          letterSpacing="-0.02em"
        >
          {group.title}
        </Text>
        <Text fontFamily="space" fontSize={{ base: "sm", md: "md" }} color={index === 0 ? "whiteAlpha.800" : colors.muted} mt={3} maxW="34ch">
          {group.blurb}
        </Text>
      </Box>

      <Box as="ul" listStyleType="none" position="relative" mt="auto">
        {group.items.map((item, i) => (
          <ItemRow
            key={item.id}
            item={item}
            i={i}
            line={index === 0 ? "whiteAlpha.300" : colors.border}
            muted={index === 0 ? "whiteAlpha.800" : colors.muted}
            accent={index === 0 ? "yellow" : colors.accent}
          />
        ))}
      </Box>
    </MotionBox>
  );
};

/** Índice inferior: los 4 grupos + barra que se llena con el scroll. */
const Progress = ({ progress, colors, trackRef, distance }) => {
  const fill = useSpring(progress, { stiffness: 200, damping: 40, restDelta: 0.001 });
  const labelRefs = useRef([]);

  useMotionValueEvent(progress, "change", (v) => {
    // Grupo activo = el panel más cerca del centro de la ventana.
    let n = 0;
    let best = Infinity;
    // Se calcula con offsetLeft (sin transform) para no leer el layout del frame anterior.
    const shift = v * distance.get();
    trackRef.current?.querySelectorAll("[data-panel]").forEach((el) => {
      const dist = Math.abs(el.offsetLeft + el.offsetWidth / 2 - shift - window.innerWidth / 2);
      if (dist < best) { best = dist; n = Number(el.dataset.panel); }
    });
    if (v < 0.02) n = 0;
    if (v > 0.97) n = GROUPS.length - 1;
    labelRefs.current.forEach((el, i) => {
      if (el) el.dataset.on = String(i === n);
    });
  });

  return (
    <Box px={{ lg: 24 }} maxW="7xl" mx="auto" w="100%" aria-hidden="true">
      <Flex justify="space-between" mb={3}>
        {GROUPS.map((g, i) => (
          <Text
            key={g.id}
            ref={(el) => (labelRefs.current[i] = el)}
            data-on={i === 0 ? "true" : "false"}
            fontFamily="mono"
            fontSize="xs"
            letterSpacing="0.12em"
            textTransform="uppercase"
            color={colors.muted}
            transition="color 0.3s ease"
            sx={{ "&[data-on=true]": { color: colors.accent, fontWeight: 700 } }}
          >
            0{i + 1} {g.title}
          </Text>
        ))}
      </Flex>
      <Box h="2px" bg={colors.border} borderRadius="full" overflow="hidden">
        <MotionBox h="100%" bg={colors.accent} transformOrigin="0% 50%" style={{ scaleX: fill }} />
      </Box>
    </Box>
  );
};

const HabilidadesB = ({ number = "02" }) => {
  const reduce = useReducedMotion();
  const isDesktop = useBreakpointValue({ base: false, lg: true }, { ssr: false });
  const pinned = Boolean(isDesktop) && !reduce;

  const outerRef = useRef(null);
  const trackRef = useRef(null);
  const distance = useMotionValue(0);
  const heightRef = useRef(null);

  const colors = {
    panel: useColorModeValue("white", "surface"),
    border: useColorModeValue("blackAlpha.200", "whiteAlpha.200"),
    muted: useColorModeValue("blackAlpha.700", "whiteAlpha.700"),
    accent: useColorModeValue("green", "yellow"),
    stroke: useColorModeValue("rgba(45,90,71,0.14)", "rgba(245,240,230,0.08)"),
  };
  const muted = colors.muted;

  // Distancia horizontal a recorrer = ancho del carril − ancho de la ventana.
  useLayoutEffect(() => {
    if (!pinned) return undefined;
    const measure = () => {
      const track = trackRef.current;
      if (!track) return;
      const d = Math.max(0, track.scrollWidth - window.innerWidth);
      distance.set(d);
      if (heightRef.current) heightRef.current.style.height = `calc(100vh + ${d}px)`;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(trackRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [pinned, distance]);

  const { scrollYProgress } = useScroll({ target: outerRef, offset: ["start start", "end end"] });
  const x = useTransform([scrollYProgress, distance], ([p, d]) => -p * d);

  const intro = (
    <Flex
      direction="column"
      justify="center"
      flexShrink={0}
      w={pinned ? { lg: "440px", xl: "500px" } : "100%"}
      pr={pinned ? 8 : 0}
      px={pinned ? 0 : { base: 2, md: 0 }}
    >
      <HabilidadesHeader number={number} size="md" />
      <Text fontFamily="space" fontSize={{ base: "md", md: "lg" }} color={muted} mt={6} maxW="30ch">
        {LEAD}
      </Text>
      <Text fontFamily="mono" fontSize="sm" color={colors.accent} mt={4}>
        {TOTAL} herramientas · {GROUPS.length} áreas
      </Text>
      {pinned && (
        <Flex align="center" gap={3} mt={10} fontFamily="mono" fontSize="xs" color={muted} aria-hidden="true">
          <MotionBox
            as="span"
            display="inline-block"
            animate={{ x: [0, 8, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          >
            →
          </MotionBox>
          Seguí bajando para recorrer el stack
        </Flex>
      )}
    </Flex>
  );

  if (!pinned) {
    return (
      <MotionConfig reducedMotion="user">
        <Box
          as="section"
          id="habilidades"
          aria-labelledby="habilidades-title"
          px={{ base: 4, md: 12 }}
          py={{ base: 20, md: 28 }}
        >
          <Box maxW="3xl" mx="auto">
            <Box mb={{ base: 10, md: 14 }}>{intro}</Box>
            <Flex direction="column" gap={{ base: 3, md: 4 }}>
              {GROUPS.map((g, i) => (
                <GroupPanel key={g.id} group={g} index={i} progress={scrollYProgress} pinned={false} colors={colors} />
              ))}
            </Flex>
          </Box>
        </Box>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <Box as="section" id="habilidades" aria-labelledby="habilidades-title" position="relative">
        <Box ref={(el) => { outerRef.current = el; heightRef.current = el; }} position="relative" h="300vh">
          <Flex position="sticky" top={0} h="100vh" direction="column" justify="center" overflow="hidden" pt="76px" pb={8} gap={8}>
            <MotionBox
              ref={trackRef}
              display="flex"
              alignItems="center"
              gap={5}
              w="max-content"
              pl={{ lg: 24 }}
              pr={{ lg: 24 }}
              style={{ x }}
            >
              {intro}
              {GROUPS.map((g, i) => (
                <GroupPanel key={g.id} group={g} index={i} progress={scrollYProgress} pinned colors={colors} />
              ))}
            </MotionBox>
            <Progress progress={scrollYProgress} colors={colors} trackRef={trackRef} distance={distance} />
          </Flex>
        </Box>
      </Box>
    </MotionConfig>
  );
};

export default HabilidadesB;
