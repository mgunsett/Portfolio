import { useRef, useState } from "react";
import {
  Box, Button, Flex, Grid, Heading, Image, Link, Text, Wrap, WrapItem, useBreakpointValue, useColorModeValue,
} from "@chakra-ui/react";
import {
  AnimatePresence, MotionConfig, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform,
} from "framer-motion";
import { FiArrowUpRight, FiLock, FiRotateCw } from "react-icons/fi";
import { MotionBox } from "../../ui/Motion";
import ModalProyects from "../../casos/ModalProyects.jsx";
import ProyectosHeader from "./ProyectosHeader";
import { EASE, LEAD, PROJECTS, TOTAL } from "./proyectosContent";
import { trackVisit, useProjectModal } from "./useProjectModal";

/**
 * Opción A · "Deploy".
 *
 * Sigue la línea del hero C, la terminal del Perfil y el editor de
 * Habilidades, pero con el objeto que cierra el ciclo: el navegador. Al bajar,
 * la escena queda fija y cada proyecto se "publica" en una pestaña: se tipea
 * su dominio real en la barra de direcciones, corre la barra de carga y la
 * captura se renderiza de arriba hacia abajo. A la derecha, la tarjeta verde
 * de marca es el panel de deploy: nombre, qué se construyó, stack y el
 * historial de publicaciones, con el acceso a la vista previa (modal) y a la web.
 *
 * - Desktop (lg+): escena fijada (sticky). Las pestañas son botones que llevan
 *   el scroll hasta ese proyecto.
 * - Mobile/tablet y prefers-reduced-motion: sin fijar; una ventana por
 *   proyecto que se "carga" al entrar en pantalla (sin animación si se pide).
 */

// Tramo del progreso en el que se recorren los proyectos.
const START = 0.04;
const END = 0.96;
const stepFrom = (p) => {
  const t = (p - START) / (END - START);
  return Math.max(0, Math.min(TOTAL - 1, Math.floor(t * TOTAL)));
};

/* Colores del navegador (siempre oscuro, como la terminal y el editor). */
const W = {
  bg: "surface",
  bar: "#161616",
  line: "whiteAlpha.200",
  text: "beige",
  dim: "whiteAlpha.700",
};

const Dots = () => (
  <Flex gap={1.5} align="center" flexShrink={0} aria-hidden="true">
    <Box w="11px" h="11px" borderRadius="full" bg="#FF5F57" />
    <Box w="11px" h="11px" borderRadius="full" bg="yellow" />
    <Box w="11px" h="11px" borderRadius="full" bg="greenSoft" />
  </Flex>
);

/** Dominio que se "tipea" en la barra de direcciones (fuente mono: 1ch por letra). */
const TypedHost = ({ host, animate }) => (
  <Box as="span" display="inline-flex" alignItems="center" minW={0}>
    <Text as="span" color="whiteAlpha.600" flexShrink={0}>https://</Text>
    <MotionBox
      as="span"
      display="inline-block"
      overflow="hidden"
      whiteSpace="nowrap"
      verticalAlign="bottom"
      color={W.text}
      initial={animate ? { maxWidth: "0ch" } : false}
      animate={{ maxWidth: `${host.length + 0.5}ch` }}
      transition={{ duration: Math.min(0.9, host.length * 0.035), ease: "linear" }}
    >
      {host}
    </MotionBox>
    {animate && (
      <MotionBox
        as="span"
        display="inline-block"
        w="2px"
        h="1.05em"
        ml="2px"
        bg="yellow"
        flexShrink={0}
        animate={{ opacity: [1, 1, 0, 0] }}
        transition={{ duration: 1, repeat: Infinity, times: [0, 0.5, 0.5, 1] }}
      />
    )}
  </Box>
);

/** Barra de direcciones: candado, dominio real y recarga. */
const AddressBar = ({ project, animate, right }) => (
  <Flex
    align="center"
    gap={2.5}
    h="34px"
    px={3}
    borderRadius="lg"
    bg="whiteAlpha.100"
    border="1px solid"
    borderColor={W.line}
    fontFamily="mono"
    fontSize={{ base: "11px", md: "12px" }}
    minW={0}
    flex="1"
  >
    <Box as={FiLock} color="greenSoft" flexShrink={0} aria-hidden="true" />
    <Box flex="1" minW={0} overflow="hidden">
      <TypedHost key={project.slug} host={project.host} animate={animate} />
    </Box>
    {right}
    <Box as={FiRotateCw} color="whiteAlpha.600" flexShrink={0} aria-hidden="true" />
  </Flex>
);

/** Barra de carga amarilla que cruza la ventana cada vez que cambia el proyecto. */
const LoadBar = ({ animate }) =>
  animate ? (
    <MotionBox
      position="absolute"
      top={0}
      left={0}
      right={0}
      h="2px"
      bg="yellow"
      zIndex={3}
      transformOrigin="0% 50%"
      initial={{ scaleX: 0, opacity: 1 }}
      animate={{ scaleX: 1, opacity: [1, 1, 0] }}
      transition={{ scaleX: { duration: 0.55, ease: EASE }, opacity: { duration: 0.8, times: [0, 0.8, 1] } }}
    />
  ) : null;

/** Captura que se "renderiza" de arriba hacia abajo. */
const Render = ({ project, animate, eager, fit = "contain" }) => (
  <MotionBox
    position="absolute"
    inset={0}
    overflow="hidden"
    initial={animate ? { clipPath: "inset(0% 0% 100% 0%)", zIndex: 2 } : false}
    animate={{ clipPath: "inset(0% 0% 0% 0%)", zIndex: 2 }}
    exit={{ zIndex: 1, opacity: 0, transition: { zIndex: { duration: 0 }, opacity: { delay: 1.1, duration: 0.01 } } }}
    transition={{ clipPath: { duration: 0.75, delay: 0.35, ease: EASE } }}
  >
    {/* Fondo: la misma captura desenfocada, para que la captura entera (contain) no deje bandas vacías. */}
    <Image
      src={project.cover}
      alt=""
      position="absolute"
      inset={0}
      w="100%"
      h="100%"
      objectFit="cover"
      filter="blur(24px) brightness(0.55)"
      transform="scale(1.15)"
      draggable={false}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
    <Image
      src={project.cover}
      alt={`Captura del sitio de ${project.name}`}
      position="relative"
      w="100%"
      h="100%"
      objectFit={fit}
      objectPosition="top center"
      draggable={false}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  </MotionBox>
);

/** Ventana del navegador de la escena fijada: pestañas, dirección y viewport. */
const Browser = ({ active, animate, onTab, onPreview }) => {
  const project = PROJECTS[active];
  return (
    <Flex
      direction="column"
      h="100%"
      borderRadius="2xl"
      bg={W.bg}
      color={W.text}
      border="1px solid"
      borderColor="whiteAlpha.200"
      overflow="hidden"
      boxShadow="0 30px 80px -30px rgba(0,0,0,0.85)"
    >
      {/* Pestañas: una por proyecto (son botones: llevan el scroll a ese proyecto) */}
      <Flex align="flex-end" gap={1} h="44px" pl={4} pr={2} bg={W.bar} flexShrink={0}>
        <Flex h="100%" align="center" mr={2}><Dots /></Flex>
        <Flex flex="1" minW={0} gap={1} role="group" aria-label="Proyectos">
          {PROJECTS.map((p, i) => {
            const on = i === active;
            return (
              <Box
                as="button"
                type="button"
                key={p.slug}
                onClick={() => onTab(i)}
                aria-current={on ? "true" : undefined}
                aria-label={`Proyecto ${p.index}: ${p.name}`}
                flex="1 1 0"
                minW={0}
                h="36px"
                px={3}
                display="flex"
                alignItems="center"
                gap={2}
                borderTopRadius="lg"
                bg={on ? W.bg : "transparent"}
                color={on ? W.text : "whiteAlpha.700"}
                fontFamily="space"
                fontSize="12px"
                position="relative"
                transition="background-color 0.25s ease, color 0.25s ease"
                _hover={{ bg: on ? W.bg : "whiteAlpha.100", color: W.text }}
                _focusVisible={{ outline: "2px solid", outlineColor: "yellow", outlineOffset: "-2px" }}
              >
                <Box w="6px" h="6px" borderRadius="full" flexShrink={0} bg={on ? "yellow" : i < active ? "greenSoft" : "whiteAlpha.400"} />
                <Text as="span" noOfLines={1} textAlign="left">{p.name}</Text>
                {on && <Box position="absolute" left={0} right={0} top={0} h="2px" bg="yellow" borderTopRadius="lg" />}
              </Box>
            );
          })}
        </Flex>
      </Flex>

      {/* Barra de direcciones */}
      <Flex align="center" gap={3} px={4} py={2.5} borderBottom="1px solid" borderColor={W.line} flexShrink={0}>
        <AddressBar
          project={project}
          animate={animate}
          right={
            <Text as="span" fontSize="11px" color="whiteAlpha.600" flexShrink={0} display={{ base: "none", xl: "inline" }}>
              {project.year}
            </Text>
          }
        />
      </Flex>

      {/* Viewport: la captura; click/tap abre la vista previa en vivo (modal) */}
      <Box
        as="button"
        type="button"
        onClick={() => onPreview(project)}
        aria-label={`Abrir la vista previa en vivo de ${project.name}`}
        flex="1"
        minH={0}
        position="relative"
        overflow="hidden"
        bg="#0E0E0E"
        role="group"
        cursor="pointer"
        _focusVisible={{ outline: "2px solid", outlineColor: "yellow", outlineOffset: "-3px" }}
      >
        <LoadBar key={`load-${project.slug}`} animate={animate} />
        <AnimatePresence initial={false}>
          <Render key={project.slug} project={project} animate={animate} eager />
        </AnimatePresence>
        <Flex
          position="absolute"
          inset={0}
          zIndex={4}
          align="flex-end"
          justify="flex-end"
          p={4}
          opacity={0}
          transition="opacity 0.25s ease"
          _groupHover={{ opacity: 1 }}
          _groupFocusVisible={{ opacity: 1 }}
          bgGradient="linear(to-t, rgba(11,11,11,0.55), transparent 45%)"
        >
          <Flex align="center" gap={2} px={4} py={2} borderRadius="full" bg="beige" color="background" fontFamily="space" fontSize="sm" fontWeight="600">
            Vista previa en vivo <FiArrowUpRight aria-hidden="true" />
          </Flex>
        </Flex>
      </Box>

      {/* Barra de estado: el deploy publicado */}
      <Flex
        align="center"
        justify="space-between"
        gap={3}
        px={4}
        h="34px"
        bg="green"
        color="beige"
        fontFamily="mono"
        fontSize="xs"
        flexShrink={0}
        aria-hidden="true"
      >
        <Text as="span" noOfLines={1}>✓ publicado · {project.host}</Text>
        <Text as="span" flexShrink={0} color="yellow" fontWeight="700">
          {project.index}/{String(TOTAL).padStart(2, "0")}
        </Text>
      </Flex>
    </Flex>
  );
};

/** Stack del proyecto como chips sobre el verde. */
const TechChips = ({ tech, max }) => {
  const list = max ? tech.slice(0, max) : tech;
  const rest = max ? tech.length - list.length : 0;
  return (
    <Wrap spacing={2}>
      {list.map((t) => (
        <WrapItem key={t}>
          <Text
            as="span"
            px={2.5}
            py={1}
            borderRadius="full"
            border="1px solid"
            borderColor="rgba(248,246,241,0.35)"
            fontFamily="mono"
            fontSize="11px"
            color="beige"
          >
            {t}
          </Text>
        </WrapItem>
      ))}
      {rest > 0 && (
        <WrapItem>
          <Text as="span" px={2} py={1} fontFamily="mono" fontSize="11px" color="rgba(248,246,241,0.8)">
            +{rest}
          </Text>
        </WrapItem>
      )}
    </Wrap>
  );
};

/** Acciones: vista previa (modal, mide ver_caso) y link directo a la web. */
const Actions = ({ project, onPreview, size = "md" }) => (
  <Flex gap={3} wrap="wrap">
    <Button
      onClick={() => onPreview(project)}
      size={size}
      minH="44px"
      borderRadius="full"
      bg="beige"
      color="background"
      fontFamily="space"
      fontWeight="600"
      _hover={{ bg: "yellow" }}
      _focusVisible={{ outline: "2px solid", outlineColor: "yellow", outlineOffset: "3px" }}
    >
      Ver proyecto
    </Button>
    <Button
      as={Link}
      href={project.url}
      isExternal
      onClick={() => trackVisit(project)}
      size={size}
      minH="44px"
      borderRadius="full"
      variant="outline"
      borderColor="rgba(248,246,241,0.5)"
      color="beige"
      fontFamily="space"
      fontWeight="500"
      rightIcon={<FiArrowUpRight aria-hidden="true" />}
      aria-label={`Visitar la web de ${project.name} (se abre en otra pestaña)`}
      _hover={{ bg: "whiteAlpha.200", textDecoration: "none" }}
      _focusVisible={{ outline: "2px solid", outlineColor: "yellow", outlineOffset: "3px" }}
    >
      Visitar web
    </Button>
  </Flex>
);

/** Fondo de la tarjeta verde (el mismo del render de Habilidades D). */
const GreenBg = () => (
  <Box
    position="absolute"
    inset={0}
    opacity={0.12}
    bgImage="repeating-linear-gradient(115deg, transparent 0 38px, rgba(232,213,163,0.5) 38px 39px)"
    pointerEvents="none"
  />
);
const GREEN_GRADIENT = "radial(circle at 22% 18%, #3E7660 0%, green 55%, #1E3F31 100%)";

/** Tarjeta verde: el panel de deploy del proyecto activo. */
const DeployCard = ({ active, animate, onPreview }) => {
  const project = PROJECTS[active];
  return (
    <Flex
      direction="column"
      h="100%"
      borderRadius="3xl"
      bgGradient={GREEN_GRADIENT}
      color="beige"
      p={{ lg: 6, xl: 7 }}
      position="relative"
      overflow="hidden"
    >
      <GreenBg />

      <Flex position="relative" justify="space-between" align="center" fontFamily="mono" fontSize="xs" mb="2.4vh" aria-hidden="true">
        <Text as="span" color="yellow">{"<Deploy />"}</Text>
        <Text as="span" color="rgba(248,246,241,0.85)">producción ✓</Text>
      </Flex>

      <Box position="relative" flex="1" minH={0}>
        <AnimatePresence mode="wait" initial={false}>
          <MotionBox
            key={project.slug}
            initial={animate ? { opacity: 0, y: 16 } : false}
            animate={{ opacity: 1, y: 0 }}
            exit={animate ? { opacity: 0, y: -10, transition: { duration: 0.15 } } : undefined}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <Text fontFamily="mono" fontSize="xs" color="yellow" mb={2}>
              {project.index} · {project.category} · {project.year}
            </Text>
            <Heading
              as="h3"
              fontFamily="heading"
              fontWeight="700"
              fontSize={{ lg: "4xl", xl: "5xl" }}
              lineHeight="0.95"
              letterSpacing="-0.02em"
              textTransform="uppercase"
              mb={2}
            >
              {project.name}
            </Heading>
            <Text fontFamily="space" fontSize="md" fontWeight="600" color="beige" mb={3}>
              {project.title}
            </Text>
            <Text
              fontFamily="space"
              fontSize={{ lg: "sm", xl: "md" }}
              color="rgba(248,246,241,0.88)"
              maxW="46ch"
              mb="2.4vh"
              noOfLines={4}
            >
              {project.description}
            </Text>
            <Box mb="2.8vh">
              <TechChips tech={project.tech} max={6} />
            </Box>
            <Actions project={project} onPreview={onPreview} />
          </MotionBox>
        </AnimatePresence>
      </Box>

      {/* Historial de publicaciones (decorativo: las pestañas ya navegan) */}
      <Box
        position="relative"
        mt={4}
        pt={4}
        borderTop="1px solid"
        borderColor="rgba(248,246,241,0.2)"
        fontFamily="mono"
        fontSize="12px"
        aria-hidden="true"
        sx={{ "@media (max-height: 800px)": { display: "none" } }}
      >
        <Text fontSize="10px" letterSpacing="0.16em" textTransform="uppercase" color="rgba(248,246,241,0.7)" mb={2}>
          Historial de deploys
        </Text>
        {PROJECTS.map((p, i) => {
          const state = i < active ? "done" : i === active ? "now" : "next";
          return (
            <Flex
              key={p.slug}
              justify="space-between"
              gap={3}
              py="3px"
              color={state === "next" ? "rgba(248,246,241,0.5)" : "beige"}
              fontWeight={state === "now" ? "700" : "400"}
            >
              <Text as="span" noOfLines={1}>
                <Box as="span" color={state === "now" ? "yellow" : undefined} mr={2}>
                  {state === "done" ? "✓" : state === "now" ? "●" : "○"}
                </Box>
                {p.host}
              </Text>
              <Text as="span" flexShrink={0}>{p.year}</Text>
            </Flex>
          );
        })}
      </Box>
    </Flex>
  );
};

/** Mobile/tablet: una ventana por proyecto que se "carga" al entrar en pantalla. */
const FlowCard = ({ project, animate, onPreview }) => {
  const [seen, setSeen] = useState(!animate);
  return (
    <MotionBox
      as="article"
      aria-labelledby={`proyecto-${project.slug}`}
      borderRadius="2xl"
      overflow="hidden"
      bg={W.bg}
      border="1px solid"
      borderColor="whiteAlpha.200"
      boxShadow="0 24px 60px -30px rgba(0,0,0,0.8)"
      initial={animate ? { opacity: 0, y: 28 } : false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.6, ease: EASE }}
      onViewportEnter={() => setSeen(true)}
    >
      <Flex align="center" gap={3} px={3} py={2.5} bg={W.bar} color={W.text} borderBottom="1px solid" borderColor={W.line}>
        <Dots />
        {seen ? (
          <AddressBar project={project} animate={animate} />
        ) : (
          <Box flex="1" h="34px" borderRadius="lg" bg="whiteAlpha.100" />
        )}
      </Flex>

      <Box
        as="button"
        type="button"
        onClick={() => onPreview(project)}
        aria-label={`Abrir la vista previa en vivo de ${project.name}`}
        display="block"
        w="100%"
        position="relative"
        overflow="hidden"
        bg="#0E0E0E"
        sx={{ aspectRatio: "16 / 9" }}
        _focusVisible={{ outline: "2px solid", outlineColor: "yellow", outlineOffset: "-3px" }}
      >
        {seen && <LoadBar animate={animate} />}
        {seen && <Render project={project} animate={animate} fit="cover" />}
      </Box>

      <Box position="relative" overflow="hidden" bgGradient={GREEN_GRADIENT} color="beige" p={{ base: 5, md: 6 }}>
        <GreenBg />
        <Box position="relative">
          <Flex justify="space-between" fontFamily="mono" fontSize="xs" mb={2} gap={3}>
            <Text as="span" color="yellow" noOfLines={1}>{project.index} · {project.category}</Text>
            <Text as="span" flexShrink={0} color="rgba(248,246,241,0.85)">{project.year}</Text>
          </Flex>
          <Heading
            as="h3"
            id={`proyecto-${project.slug}`}
            fontFamily="heading"
            fontWeight="700"
            fontSize={{ base: "3xl", md: "4xl" }}
            lineHeight="0.95"
            letterSpacing="-0.02em"
            textTransform="uppercase"
            mb={2}
          >
            {project.name}
          </Heading>
          <Text fontFamily="space" fontSize="sm" fontWeight="600" mb={2}>{project.title}</Text>
          <Text fontFamily="space" fontSize="sm" color="rgba(248,246,241,0.88)" mb={4} noOfLines={3}>
            {project.description}
          </Text>
          <Box mb={5}>
            <TechChips tech={project.tech} max={4} />
          </Box>
          <Actions project={project} onPreview={onPreview} size="sm" />
        </Box>
      </Box>
    </MotionBox>
  );
};

const ProyectosA = ({ number = "03" }) => {
  const reduce = useReducedMotion();
  const isDesktop = useBreakpointValue({ base: false, lg: true }, { ssr: false });
  const pinned = Boolean(isDesktop) && !reduce;
  const animate = !reduce;
  const modal = useProjectModal();

  const trackRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const bar = useSpring(scrollYProgress, { stiffness: 160, damping: 30, mass: 0.4 });
  const barScale = useTransform(bar, [0, 1], [0, 1]);

  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const s = stepFrom(v);
    setActive((prev) => (prev === s ? prev : s));
  });

  // Tarjeta verde: se "abre" de abajo hacia arriba mientras la escena llega a fijarse (como el hero C).
  const { scrollYProgress: enter } = useScroll({ target: trackRef, offset: ["start 75%", "start start"] });
  const clipPath = useTransform(enter, (v) => `inset(${((1 - Math.min(1, Math.max(0, v))) * 100).toFixed(1)}% 0% 0% 0% round 24px)`);

  /** Lleva el scroll al centro del tramo de un proyecto. */
  const goTo = (i) => {
    const el = trackRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const range = el.offsetHeight - window.innerHeight;
    const p = START + ((i + 0.5) / TOTAL) * (END - START);
    window.scrollTo({ top: top + range * p, behavior: "smooth" });
  };

  const accent = useColorModeValue("green", "yellow");
  const muted = useColorModeValue("blackAlpha.700", "whiteAlpha.700");
  const track = useColorModeValue("blackAlpha.200", "whiteAlpha.200");

  const modalEl = <ModalProyects isOpen={modal.isOpen} onClose={modal.close} project={modal.project} />;

  if (!pinned) {
    return (
      <MotionConfig reducedMotion="user">
        <Box as="section" id="proyectos" aria-labelledby="proyectos-title" px={{ base: 4, md: 12 }} py={{ base: 20, md: 28 }}>
          <Box maxW="3xl" mx="auto">
            <Box px={{ base: 2, md: 0 }} mb={{ base: 8, md: 10 }}>
              <ProyectosHeader number={number} size="md" />
              <Text fontFamily="space" fontSize={{ base: "md", md: "lg" }} color={muted} mt={5} maxW="52ch">
                {LEAD}
              </Text>
            </Box>
            <Flex direction="column" gap={{ base: 6, md: 8 }}>
              {PROJECTS.map((p) => (
                <FlowCard key={p.slug} project={p} animate={animate} onPreview={modal.open} />
              ))}
            </Flex>
          </Box>
        </Box>
        {modalEl}
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <Box as="section" id="proyectos" aria-labelledby="proyectos-title" position="relative">
        <Box ref={trackRef} position="relative" h={`${100 + TOTAL * 62}vh`}>
          <Box position="sticky" top={0} h="100vh" minH="640px" overflow="hidden" pt="84px" pb={{ lg: 6, xl: 8 }} px={{ lg: 12, xl: 24 }}>
            <Grid maxW="7xl" mx="auto" h="100%" templateColumns="7fr 5fr" gap={{ lg: 8, xl: 10 }}>
              <Flex direction="column" gap={{ lg: 5, xl: 6 }} minH={0}>
                <Flex align="flex-end" justify="space-between" gap={8} flexShrink={0}>
                  <ProyectosHeader number={number} size="md" />
                  <Text
                    fontFamily="space"
                    fontSize="sm"
                    color={muted}
                    maxW="34ch"
                    pb={1}
                    sx={{ "@media (max-width: 79.99em), (max-height: 820px)": { display: "none" } }}
                  >
                    {LEAD}
                  </Text>
                </Flex>
                <Box flex="1" minH={0}>
                  <Browser active={active} animate={animate} onTab={goTo} onPreview={modal.open} />
                </Box>
              </Flex>
              <MotionBox h="100%" minH={0} style={{ clipPath, WebkitClipPath: clipPath }}>
                <DeployCard active={active} animate={animate} onPreview={modal.open} />
              </MotionBox>
            </Grid>

            {/* Progreso del recorrido (como en el hero) */}
            <Box aria-hidden="true" position="absolute" right={{ lg: 4, xl: 8 }} top="30%" h="40%" w="2px" bg={track}>
              <MotionBox w="100%" h="100%" bg={accent} style={{ scaleY: barScale, transformOrigin: "50% 0%" }} />
            </Box>
          </Box>
        </Box>
      </Box>
      {modalEl}
    </MotionConfig>
  );
};

export default ProyectosA;
