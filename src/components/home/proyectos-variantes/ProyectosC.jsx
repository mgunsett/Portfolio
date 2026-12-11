import { useRef, useState } from "react";
import {
  Box, Button, Flex, Grid, Heading, Image, Link, Text, Wrap, WrapItem, useColorModeValue,
} from "@chakra-ui/react";
import { AnimatePresence, MotionConfig, useReducedMotion } from "framer-motion";
import { FiArrowLeft, FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import { MotionBox } from "../../ui/Motion";
import ModalProyects from "../../casos/ModalProyects.jsx";
import ProyectosHeader from "./ProyectosHeader";
import { EASE, LEAD, PROJECTS, TOTAL } from "./proyectosContent";
import { trackVisit, useProjectModal } from "./useProjectModal";

/**
 * Opción C · "Mazo".
 *
 * Los proyectos como un mazo de cartas sobre la mesa verde de marca. La
 * interacción es la protagonista: la carta de arriba se arrastra (o se
 * desliza con el dedo) y al soltarla sale volando y vuelve al fondo del mazo,
 * dejando ver la siguiente. Al costado, la ficha del proyecto cambia con la
 * carta: qué es, qué se construyó, stack, y los accesos a la vista previa
 * (modal) y a la web.
 *
 * - Teclado: flechas ← → sobre el mazo, botones anterior/siguiente y puntos.
 * - Tap/click en la carta de arriba: abre la vista previa en vivo.
 * - prefers-reduced-motion: cambio de carta sin vuelos ni inclinaciones.
 */

// Inclinación y posición de las cartas según su profundidad en el mazo.
const ROT = [0, -5, 4, -3];
const DEPTH = 3; // cartas visibles detrás de la de arriba
const THROW = 640; // px que vuela la carta al salir

const pose = (d, reduce) => {
  const visible = d <= DEPTH;
  return {
    x: 0,
    y: reduce ? 0 : `${-d * 7}%`,
    scale: reduce ? 1 : 1 - d * 0.07,
    rotate: reduce ? 0 : (ROT[d] ?? 0),
    opacity: reduce ? (d === 0 ? 1 : 0) : visible ? 1 : 0,
    zIndex: TOTAL - d,
  };
};

/** Una carta del mazo: la captura del sitio con su nombre al pie. */
const DeckCard = ({ project, depth, moving, reduce, onThrow, onOpen }) => {
  const top = depth === 0;
  const base = pose(depth, reduce);
  // Un arrastre no tiene que abrir el modal al soltar: se compara dónde empezó y terminó el toque.
  const tapStart = useRef(null);

  // La carta que cambia de lugar viaja hacia un costado y vuelve por el otro plano.
  let animate = base;
  if (moving && !reduce) {
    const out = moving.dir * THROW;
    animate = {
      ...base,
      x: [null, out, 0],
      rotate: [null, moving.dir * 14, base.rotate],
      zIndex: moving.toTop ? [1, TOTAL + 1, TOTAL + 1] : [TOTAL + 1, TOTAL + 1, 1],
    };
  }

  return (
    <MotionBox
      position="absolute"
      left="7%"
      right="7%"
      bottom={{ base: "8%", md: "10%" }}
      sx={{ aspectRatio: "16 / 10" }}
      borderRadius="2xl"
      overflow="hidden"
      bg="surface"
      border="1px solid"
      borderColor="rgba(248,246,241,0.18)"
      boxShadow="0 30px 60px -24px rgba(0,0,0,0.7)"
      cursor={top ? "grab" : "default"}
      style={{ touchAction: "pan-y", transformOrigin: "50% 100%" }}
      initial={false}
      animate={animate}
      transition={
        moving && !reduce
          ? { duration: 0.75, times: [0, 0.42, 1], ease: EASE }
          : { duration: reduce ? 0.25 : 0.55, ease: EASE }
      }
      drag={top && !reduce ? "x" : false}
      dragSnapToOrigin
      dragElastic={0.9}
      whileDrag={{ cursor: "grabbing" }}
      onDragEnd={(_, info) => {
        if (Math.abs(info.offset.x) > 110 || Math.abs(info.velocity.x) > 600) {
          onThrow(info.offset.x < 0 ? -1 : 1);
        }
      }}
      onTapStart={(e) => { tapStart.current = e.clientX; }}
      onTap={top ? (e) => { if (Math.abs(e.clientX - (tapStart.current ?? e.clientX)) < 8) onOpen(project); } : undefined}
    >
      <Image
        src={project.cover}
        alt=""
        w="100%"
        h="100%"
        objectFit="cover"
        objectPosition="top center"
        draggable={false}
        loading={depth <= DEPTH ? "eager" : "lazy"}
        decoding="async"
        pointerEvents="none"
      />
      {/* Velo que oscurece las cartas de atrás */}
      <Box
        position="absolute"
        inset={0}
        bg="background"
        opacity={top ? 0 : 0.35 + depth * 0.08}
        transition="opacity 0.4s ease"
        pointerEvents="none"
      />
      <Flex
        position="absolute"
        left={0}
        right={0}
        bottom={0}
        align="center"
        justify="space-between"
        gap={3}
        px={{ base: 3, md: 4 }}
        py={{ base: 2, md: 2.5 }}
        bg="rgba(11,11,11,0.82)"
        sx={{ backdropFilter: "blur(8px)" }}
        color="beige"
        fontFamily="mono"
        fontSize={{ base: "10px", md: "xs" }}
        pointerEvents="none"
      >
        <Text as="span" noOfLines={1}>
          <Box as="span" color="yellow" mr={2}>{project.index}</Box>
          {project.host}
        </Text>
        <Text as="span" flexShrink={0} color="rgba(248,246,241,0.8)">{project.year}</Text>
      </Flex>
    </MotionBox>
  );
};

const ProyectosC = ({ number = "03" }) => {
  const reduce = useReducedMotion();
  const modal = useProjectModal();
  const [state, setState] = useState({ active: 0, moving: null });
  const { active, moving } = state;
  const project = PROJECTS[active];

  /** delta +1: la de arriba se va al fondo. delta -1: la del fondo vuelve arriba. */
  const go = (delta, dir = -1) =>
    setState((s) => {
      const next = (s.active + delta + TOTAL) % TOTAL;
      const slug = delta > 0 ? PROJECTS[s.active].slug : PROJECTS[next].slug;
      return { active: next, moving: { slug, dir, toTop: delta < 0, id: Date.now() } };
    });
  const goTo = (i) => {
    if (i === active) return;
    setState({ active: i, moving: null });
  };

  const onKey = (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); modal.open(project); }
  };

  const accent = useColorModeValue("green", "yellow");
  const muted = useColorModeValue("blackAlpha.700", "whiteAlpha.700");
  const chipBorder = useColorModeValue("blackAlpha.300", "whiteAlpha.300");
  const ctrlBg = useColorModeValue("blackAlpha.100", "whiteAlpha.100");
  const ctrlHover = useColorModeValue("blackAlpha.200", "whiteAlpha.200");
  const dotOff = useColorModeValue("blackAlpha.300", "whiteAlpha.300");
  const outlineColor = useColorModeValue("blackAlpha.400", "whiteAlpha.400");
  const nextName = PROJECTS[(active + 1) % TOTAL].name;

  const controls = (
    <Flex align="center" justify="space-between" gap={4} wrap="wrap">
      <Flex align="center" gap={2}>
        <Box
          as="button"
          type="button"
          onClick={() => go(-1)}
          aria-label="Proyecto anterior"
          w="48px"
          h="48px"
          borderRadius="full"
          display="flex"
          alignItems="center"
          justifyContent="center"
          bg={ctrlBg}
          _hover={{ bg: ctrlHover }}
          _focusVisible={{ outline: "2px solid", outlineColor: accent, outlineOffset: "2px" }}
        >
          <FiArrowLeft aria-hidden="true" />
        </Box>
        <Box
          as="button"
          type="button"
          onClick={() => go(1)}
          aria-label={`Siguiente proyecto: ${nextName}`}
          w="48px"
          h="48px"
          borderRadius="full"
          display="flex"
          alignItems="center"
          justifyContent="center"
          bg="green"
          color="beige"
          _hover={{ bg: "#24493A" }}
          _focusVisible={{ outline: "2px solid", outlineColor: accent, outlineOffset: "2px" }}
        >
          <FiArrowRight aria-hidden="true" />
        </Box>
      </Flex>
      <Flex align="center" role="group" aria-label="Elegir proyecto">
        {PROJECTS.map((p, i) => (
          <Box
            as="button"
            type="button"
            key={p.slug}
            onClick={() => goTo(i)}
            aria-label={`Proyecto ${p.index}: ${p.name}`}
            aria-current={i === active ? "true" : undefined}
            w={{ base: "30px", md: "34px" }}
            h="44px"
            display="flex"
            alignItems="center"
            justifyContent="center"
            borderRadius="md"
            _focusVisible={{ outline: "2px solid", outlineColor: accent }}
          >
            <Box
              h="6px"
              w={i === active ? "22px" : "6px"}
              borderRadius="full"
              bg={i === active ? accent : dotOff}
              transition="all 0.35s cubic-bezier(0.22,1,0.36,1)"
            />
          </Box>
        ))}
      </Flex>
    </Flex>
  );

  return (
    <MotionConfig reducedMotion="user">
      <Box as="section" id="proyectos" aria-labelledby="proyectos-title" px={{ base: 4, md: 12, xl: 24 }} py={{ base: 20, md: 28 }} overflowX="clip">
        <Box maxW="7xl" mx="auto">
          <Grid
            templateColumns={{ base: "1fr", lg: "7fr 5fr" }}
            gap={{ base: 5, lg: 12, xl: 16 }}
            alignItems="end"
            px={{ base: 2, md: 0 }}
            mb={{ base: 8, md: 12 }}
          >
            <ProyectosHeader number={number} />
            <Text fontFamily="space" fontSize={{ base: "md", md: "lg" }} color={muted} maxW="52ch">
              {LEAD}
            </Text>
          </Grid>

          <Grid templateColumns={{ base: "1fr", lg: "7fr 5fr" }} gap={{ base: 6, lg: 12, xl: 16 }} alignItems="center">
            {/* Mesa verde con el mazo */}
            <Box
              position="relative"
              borderRadius={{ base: "2xl", md: "3xl" }}
              bgGradient="radial(circle at 22% 18%, #3E7660 0%, green 55%, #1E3F31 100%)"
              overflow="hidden"
              sx={{ aspectRatio: { base: "1 / 0.86", md: "16 / 12" } }}
              tabIndex={0}
              role="group"
              aria-roledescription="mazo"
              aria-label={`Mazo de proyectos: ${project.name}, ${active + 1} de ${TOTAL}. Usá las flechas para pasar de proyecto y Enter para ver la web en vivo.`}
              onKeyDown={onKey}
              _focusVisible={{ outline: "2px solid", outlineColor: accent, outlineOffset: "4px" }}
            >
              <Box
                position="absolute"
                inset={0}
                opacity={0.12}
                bgImage="repeating-linear-gradient(115deg, transparent 0 38px, rgba(232,213,163,0.5) 38px 39px)"
                pointerEvents="none"
              />
              <Flex
                position="absolute"
                top={{ base: 4, md: 6 }}
                left={{ base: 4, md: 6 }}
                right={{ base: 4, md: 6 }}
                justify="space-between"
                fontFamily="mono"
                fontSize="xs"
                color="beige"
                aria-hidden="true"
              >
                <Text as="span" color="yellow">{"<Mazo />"}</Text>
                <Text as="span" color="rgba(248,246,241,0.85)">
                  {project.index} / {String(TOTAL).padStart(2, "0")}
                </Text>
              </Flex>

              <Box position="absolute" inset={0} aria-hidden="true">
                {PROJECTS.map((p, i) => {
                  const depth = (i - active + TOTAL) % TOTAL;
                  const isMoving = moving && moving.slug === p.slug ? moving : null;
                  return (
                    <DeckCard
                      key={p.slug}
                      project={p}
                      depth={depth}
                      moving={isMoving}
                      reduce={reduce}
                      onThrow={(dir) => go(1, dir)}
                      onOpen={modal.open}
                    />
                  );
                })}
              </Box>

              <Text
                position="absolute"
                bottom={{ base: 2, md: 3 }}
                left={0}
                right={0}
                textAlign="center"
                fontFamily="mono"
                fontSize={{ base: "10px", md: "11px" }}
                color="rgba(248,246,241,0.85)"
                aria-hidden="true"
              >
                ← arrastrá la carta · tocá para verla en vivo →
              </Text>
            </Box>

            {/* Ficha del proyecto de arriba */}
            <Flex direction="column" gap={{ base: 6, lg: 8 }} px={{ base: 2, md: 0 }}>
              <Box display={{ base: "block", lg: "none" }}>{controls}</Box>
              <Box minH={{ lg: "380px" }} aria-live="polite">
                <AnimatePresence mode="wait" initial={false}>
                  <MotionBox
                    key={project.slug}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, x: -16, transition: { duration: 0.15 } }}
                    transition={{ duration: 0.45, ease: EASE }}
                  >
                    <Flex align="baseline" gap={3} mb={4}>
                      <Text fontFamily="mono" fontSize={{ base: "3xl", md: "4xl" }} fontWeight="700" color={accent} lineHeight="1">
                        {project.index}
                      </Text>
                      <Text fontFamily="space" fontSize="xs" letterSpacing="0.18em" textTransform="uppercase" color={muted}>
                        {project.category} · {project.year}
                      </Text>
                    </Flex>
                    <Heading
                      as="h3"
                      fontFamily="heading"
                      fontWeight="700"
                      textTransform="uppercase"
                      letterSpacing="-0.02em"
                      lineHeight="0.95"
                      fontSize={{ base: "4xl", md: "5xl" }}
                      mb={3}
                    >
                      {project.name}
                    </Heading>
                    <Text fontFamily="space" fontWeight="600" fontSize={{ base: "md", md: "lg" }} mb={3}>
                      {project.title}
                    </Text>
                    <Text fontFamily="space" fontSize={{ base: "sm", md: "md" }} color={muted} mb={5} maxW="48ch">
                      {project.description}
                    </Text>
                    <Wrap spacing={2} mb={7}>
                      {project.tech.map((t) => (
                        <WrapItem key={t}>
                          <Text as="span" px={2.5} py={1} borderRadius="full" border="1px solid" borderColor={chipBorder} fontFamily="mono" fontSize="11px">
                            {t}
                          </Text>
                        </WrapItem>
                      ))}
                    </Wrap>
                    <Flex gap={3} wrap="wrap">
                      <Button
                        onClick={() => modal.open(project)}
                        minH="48px"
                        px={6}
                        borderRadius="full"
                        bg="green"
                        color="beige"
                        fontFamily="space"
                        fontWeight="600"
                        _hover={{ bg: "#24493A" }}
                        _focusVisible={{ outline: "2px solid", outlineColor: accent, outlineOffset: "3px" }}
                      >
                        Ver proyecto
                      </Button>
                      <Button
                        as={Link}
                        href={project.url}
                        isExternal
                        onClick={() => trackVisit(project)}
                        minH="48px"
                        px={6}
                        borderRadius="full"
                        variant="outline"
                        borderColor={outlineColor}
                        fontFamily="space"
                        fontWeight="500"
                        rightIcon={<FiArrowUpRight aria-hidden="true" />}
                        aria-label={`Visitar la web de ${project.name} (se abre en otra pestaña)`}
                        _hover={{ bg: ctrlBg, textDecoration: "none" }}
                        _focusVisible={{ outline: "2px solid", outlineColor: accent, outlineOffset: "3px" }}
                      >
                        Visitar web
                      </Button>
                    </Flex>
                  </MotionBox>
                </AnimatePresence>
              </Box>
              <Box display={{ base: "none", lg: "block" }}>
                {controls}
                <Text fontFamily="space" fontSize="sm" color={muted} mt={3}>
                  Siguiente: <Box as="span" fontWeight="600" color={accent}>{nextName}</Box>
                </Text>
              </Box>
            </Flex>
          </Grid>
        </Box>
      </Box>
      <ModalProyects isOpen={modal.isOpen} onClose={modal.close} project={modal.project} />
    </MotionConfig>
  );
};

export default ProyectosC;
