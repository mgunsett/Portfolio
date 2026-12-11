import { useId, useRef, useState } from "react";
import { Box, Flex, Grid, Image, Text, chakra, useColorModeValue } from "@chakra-ui/react";
import {
  AnimatePresence, MotionConfig, animate, useAnimationFrame, useMotionValue, useReducedMotion, useSpring, useTransform,
} from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import HabilidadesHeader from "./HabilidadesHeader";
import { ALL_ITEMS, EASE, GROUPS, LEAD, TOTAL } from "./habilidadesContent";

/**
 * Opción E · "Órbita".
 *
 * El stack como un sistema: un núcleo verde de marca y cuatro órbitas, una por
 * área (Front-End adentro, UX/UI afuera). El sistema gira despacio y es la
 * interacción protagonista:
 * - Pasar el mouse, enfocar o tocar un planeta lo selecciona: el núcleo
 *   muestra la herramienta, una línea la une al centro, su órbita se
 *   enciende y la ficha lateral cuenta para qué se usa.
 * - Con el mouse se puede arrastrar el sistema para girarlo (con inercia).
 * - La leyenda filtra por área (resalta su órbita y atenúa las demás).
 * - Se pausa sola al pasar el mouse o enfocar, y tiene botón de pausa.
 *
 * Con prefers-reduced-motion no gira ni hay inercia; todo lo demás funciona.
 * Las 19 herramientas son botones reales (accesibles con teclado).
 */

const ChakraButton = chakra.button;

/** Radio de cada órbita (fracción del radio total) y ángulo inicial (°). */
const RINGS = [
  { r: 0.36, offset: -90 },
  { r: 0.5, offset: -54 },
  { r: 0.64, offset: -90 },
  { r: 0.9, offset: -45 },
];
const CORE = 0.25; // radio del núcleo
const SPEED = 360 / 90000; // una vuelta cada 90 s

const GROUP_START = GROUPS.map((g) => ALL_ITEMS.findIndex((it) => it.group === g.id));

const position = (gi, i, n) => {
  const { r, offset } = RINGS[gi];
  const a = ((offset + (360 / n) * i) * Math.PI) / 180;
  return { x: 50 + Math.cos(a) * r * 50, y: 50 + Math.sin(a) * r * 50 };
};

/** Planeta: ícono de una herramienta. Se mantiene derecho mientras el sistema gira. */
const Planet = ({ item, gi, i, n, counter, state, onSelect, colors, index }) => {
  const { x, y } = position(gi, i, n);
  const on = state === "active";
  const dim = state === "dim";
  return (
    <Box position="absolute" left={`${x}%`} top={`${y}%`} w={0} h={0} zIndex={on ? 3 : 2}>
      <MotionBox
        position="absolute"
        left={0}
        top={0}
        style={{ rotate: counter, x: "-50%", y: "-50%" }}
      >
        <MotionBox
          initial={{ opacity: 0, scale: 0.3 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.25 + index * 0.035 }}
        >
          <ChakraButton
            type="button"
            data-planet
            aria-label={`${item.name}: ${item.use}`}
            aria-pressed={on}
            onMouseEnter={() => onSelect(item.id)}
            onFocus={() => onSelect(item.id)}
            onClick={() => onSelect(item.id)}
            display="flex"
            alignItems="center"
            justifyContent="center"
            w={{ base: "44px", md: "52px", lg: "clamp(46px, 6.4vh, 60px)" }}
            h={{ base: "44px", md: "52px", lg: "clamp(46px, 6.4vh, 60px)" }}
            p={{ base: "9px", md: "11px" }}
            borderRadius="full"
            bg={colors.planet}
            border="1px solid"
            borderColor={on ? colors.accent : colors.planetBorder}
            boxShadow={on ? colors.glow : "0 6px 16px -8px rgba(0,0,0,0.45)"}
            transform={on ? "scale(1.22)" : "scale(1)"}
            opacity={dim ? 0.32 : 1}
            transition="transform 0.35s cubic-bezier(0.22,1,0.36,1), opacity 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease"
            cursor="pointer"
            _hover={{ opacity: 1 }}
            _focusVisible={{ outline: "2px solid", outlineColor: colors.accent, outlineOffset: "3px" }}
          >
            <Image src={item.icon} alt="" maxW="100%" maxH="100%" objectFit="contain" draggable={false} decoding="async" />
          </ChakraButton>
        </MotionBox>
      </MotionBox>
    </Box>
  );
};

const HabilidadesE = ({ number = "02" }) => {
  const reduce = useReducedMotion();
  const uid = useId();
  const [activeId, setActiveId] = useState(null);
  const [group, setGroup] = useState(null);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [dragging, setDragging] = useState(false);

  const orbitRef = useRef(null);
  const drag = useRef(null);
  const moved = useRef(false);

  const angle = useMotionValue(0);
  const counter = useTransform(angle, (a) => -a);

  // Inclinación 3D sutil que sigue al cursor.
  const tiltX = useSpring(0, { stiffness: 120, damping: 18 });
  const tiltY = useSpring(0, { stiffness: 120, damping: 18 });

  const spinning = !reduce && !paused && !hovering && !focusWithin;
  useAnimationFrame((_, delta) => {
    if (spinning && !drag.current) angle.set(angle.get() + delta * SPEED);
  });

  const colors = {
    accent: useColorModeValue("#2D5A47", "#E8D5A3"),
    ring: useColorModeValue("rgba(11,11,11,0.16)", "rgba(245,240,230,0.16)"),
    planet: useColorModeValue("white", "#161616"),
    planetBorder: useColorModeValue("blackAlpha.200", "whiteAlpha.200"),
    glow: useColorModeValue(
      "0 0 0 4px rgba(45,90,71,0.18), 0 12px 28px -10px rgba(11,11,11,0.45)",
      "0 0 0 4px rgba(232,213,163,0.16), 0 12px 28px -10px rgba(0,0,0,0.8)",
    ),
  };
  const accentToken = useColorModeValue("green", "yellow");
  const muted = useColorModeValue("blackAlpha.700", "whiteAlpha.700");
  const line = useColorModeValue("blackAlpha.200", "whiteAlpha.200");
  const panel = useColorModeValue("white", "surface");
  const lineVar = useColorModeValue("var(--chakra-colors-blackAlpha-200)", "var(--chakra-colors-whiteAlpha-200)");
  const halo = useColorModeValue("rgba(45,90,71,0.12)", "rgba(125,179,154,0.10)");
  const pressedBg = useColorModeValue("blackAlpha.50", "whiteAlpha.100");

  const active = ALL_ITEMS.find((it) => it.id === activeId) ?? null;
  const activeIndex = active ? ALL_ITEMS.indexOf(active) : -1;
  const focusGroup = group ?? active?.group ?? null;

  const select = (id) => {
    if (moved.current) return;
    setActiveId(id);
    const g = ALL_ITEMS.find((it) => it.id === id)?.group;
    if (group && g !== group) setGroup(null);
  };

  const step = (dir) => {
    const next = (activeIndex + dir + TOTAL) % TOTAL;
    setActiveId(ALL_ITEMS[next].id);
    setGroup(null);
  };

  // --- Arrastre (solo mouse: en táctil se deja el scroll libre) ---
  const center = () => {
    const r = orbitRef.current.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };
  const pointerAngle = (e) => {
    const [cx, cy] = center();
    return (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
  };
  const onPointerDown = (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    angle.stop();
    drag.current = { last: pointerAngle(e), t: performance.now(), v: 0, start: [e.clientX, e.clientY] };
    moved.current = false;
  };
  const onPointerMove = (e) => {
    if (e.pointerType === "mouse" && orbitRef.current && !reduce) {
      const r = orbitRef.current.getBoundingClientRect();
      tiltY.set(((e.clientX - r.left) / r.width - 0.5) * 10);
      tiltX.set(-((e.clientY - r.top) / r.height - 0.5) * 10);
    }
    const d = drag.current;
    if (!d) return;
    if (!moved.current && Math.hypot(e.clientX - d.start[0], e.clientY - d.start[1]) > 5) {
      moved.current = true;
      setDragging(true);
      orbitRef.current.setPointerCapture?.(e.pointerId);
    }
    if (!moved.current) return;
    const a = pointerAngle(e);
    let delta = a - d.last;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    const now = performance.now();
    d.v = (delta / Math.max(1, now - d.t)) * 1000;
    d.last = a;
    d.t = now;
    angle.set(angle.get() + delta);
  };
  const endDrag = () => {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    if (d && moved.current && !reduce) {
      animate(angle, angle.get(), { type: "inertia", velocity: d.v, power: 0.4, timeConstant: 500 });
    }
    // El click que sigue a un arrastre no debe seleccionar.
    setTimeout(() => { moved.current = false; }, 0);
  };
  const onPointerLeave = () => {
    setHovering(false);
    tiltX.set(0);
    tiltY.set(0);
  };

  // Línea del núcleo al planeta activo (en coordenadas del sistema, gira con él).
  const activePos = active
    ? (() => {
        const gi = GROUPS.findIndex((g) => g.id === active.group);
        const items = GROUPS[gi].items;
        return position(gi, items.findIndex((it) => it.id === active.id), items.length);
      })()
    : null;

  const legend = (
    <Grid as="ul" listStyleType="none" templateColumns={{ base: "1fr 1fr", lg: "1fr" }} gap={{ base: 2, lg: 0 }}>
      {GROUPS.map((g, gi) => {
        const on = group === g.id;
        const lit = focusGroup === g.id;
        return (
          <Box as="li" key={g.id}>
            <ChakraButton
              type="button"
              aria-pressed={on}
              onClick={() => setGroup(on ? null : g.id)}
              w="100%"
              minH="44px"
              display="flex"
              alignItems="center"
              gap={3}
              textAlign="left"
              px={{ base: 3, lg: 0 }}
              py={{ base: 2, lg: 2.5 }}
              borderRadius={{ base: "lg", lg: "none" }}
              border={{ base: "1px solid", lg: "none" }}
              borderBottom={{ lg: "1px solid" }}
              borderColor={line}
              sx={{ "@media (min-width: 62em)": { borderBottomColor: lineVar } }}
              bg={{ base: on ? pressedBg : "transparent", lg: "transparent" }}
              transition="color 0.25s ease"
              color={lit ? accentToken : undefined}
              _focusVisible={{ outline: "2px solid", outlineColor: colors.accent, outlineOffset: "2px" }}
            >
              <Box as="span" aria-hidden="true" position="relative" w="18px" h="18px" flexShrink={0}>
                <Box position="absolute" inset={0} borderRadius="full" border="1.5px solid" borderColor={lit ? colors.accent : colors.ring} />
                <Box
                  position="absolute"
                  top="50%"
                  left="50%"
                  w={`${4 + gi * 2.5}px`}
                  h={`${4 + gi * 2.5}px`}
                  transform="translate(-50%, -50%)"
                  borderRadius="full"
                  bg={lit ? colors.accent : colors.ring}
                />
              </Box>
              <Text as="span" fontFamily="mono" fontSize="xs" color={muted} display={{ base: "none", lg: "inline" }}>
                0{gi + 1}
              </Text>
              <Text as="span" fontFamily="space" fontWeight="600" fontSize={{ base: "sm", lg: "lg" }} flex="1" lineHeight="1.2">
                {g.title}
              </Text>
              <Text as="span" fontFamily="mono" fontSize="xs" color={muted}>
                {g.items.length}
              </Text>
            </ChakraButton>
          </Box>
        );
      })}
    </Grid>
  );

  const detail = (
    <Box
      position="relative"
      borderRadius="2xl"
      bg={panel}
      border="1px solid"
      borderColor={line}
      p={{ base: 5, md: 6 }}
      minH={{ base: "148px", md: "160px" }}
      aria-live="polite"
    >
      <AnimatePresence mode="wait" initial={false}>
        {active ? (
          <MotionBox
            key={active.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <Text fontFamily="mono" fontSize="xs" color={accentToken} letterSpacing="0.08em">
              {String(activeIndex + 1).padStart(2, "0")} / {TOTAL} · {active.groupTitle}
            </Text>
            <Text fontFamily="heading" fontWeight="700" fontSize={{ base: "2xl", md: "3xl" }} lineHeight="1.05" mt={2}>
              {active.name}
            </Text>
            <Text fontFamily="space" fontSize={{ base: "md", md: "lg" }} color={muted} mt={1}>
              {active.use}
            </Text>
          </MotionBox>
        ) : (
          <MotionBox key="empty" exit={{ opacity: 0, transition: { duration: 0.12 } }}>
            <Text fontFamily="mono" fontSize="xs" color={accentToken} letterSpacing="0.08em">
              {TOTAL} herramientas · {GROUPS.length} áreas
            </Text>
            <Text fontFamily="space" fontSize={{ base: "md", md: "lg" }} color={muted} mt={2} maxW="34ch">
              Pasá el mouse o tocá un ícono de la órbita para ver para qué lo uso.
            </Text>
          </MotionBox>
        )}
      </AnimatePresence>
      <Flex position="absolute" right={{ base: 3, md: 4 }} bottom={{ base: 3, md: 4 }} gap={1}>
        {[["Herramienta anterior", -1, "←"], ["Herramienta siguiente", 1, "→"]].map(([label, dir, glyph]) => (
          <ChakraButton
            key={label}
            type="button"
            aria-label={label}
            onClick={() => step(dir)}
            w="44px"
            h="44px"
            borderRadius="full"
            border="1px solid"
            borderColor={line}
            fontFamily="mono"
            _hover={{ borderColor: colors.accent, color: accentToken }}
            _focusVisible={{ outline: "2px solid", outlineColor: colors.accent, outlineOffset: "2px" }}
          >
            {glyph}
          </ChakraButton>
        ))}
      </Flex>
    </Box>
  );

  return (
    <MotionConfig reducedMotion="user">
      <Box
        as="section"
        id="habilidades"
        aria-labelledby="habilidades-title"
        position="relative"
        overflow="hidden"
        px={{ base: 4, md: 12, lg: 24 }}
        py={{ base: 20, md: 28 }}
      >
        <Grid
          maxW="7xl"
          mx="auto"
          templateColumns={{ base: "1fr", lg: "5fr 7fr" }}
          templateAreas={{
            base: `"head" "orbit" "detail" "legend"`,
            lg: `"head orbit" "legend orbit" "detail orbit"`,
          }}
          templateRows={{ lg: "auto auto 1fr" }}
          columnGap={{ lg: 12, xl: 16 }}
          rowGap={{ base: 8, lg: 8 }}
        >
          <Box gridArea="head" px={{ base: 2, md: 0 }}>
            <HabilidadesHeader number={number} size="md" />
            <Text fontFamily="space" fontSize={{ base: "md", md: "lg" }} color={muted} mt={5} maxW="36ch">
              {LEAD}
            </Text>
          </Box>
          <Box gridArea="legend" px={{ base: 2, md: 0 }}>
            <Text as="h3" fontFamily="mono" fontSize="xs" letterSpacing="0.15em" textTransform="uppercase" color={muted} mb={3}>
              Áreas · filtrar
            </Text>
            {legend}
          </Box>
          <Box gridArea="detail" alignSelf="start">{detail}</Box>

          {/* Órbita */}
          <Flex gridArea="orbit" direction="column" align="center" justify="center" gap={{ base: 4, md: 5 }}>
            <Box w="100%" maxW={{ base: "400px", md: "560px", lg: "min(100%, 72vh, 660px)" }} sx={{ perspective: "1200px" }}>
              <MotionBox
                ref={orbitRef}
                role="group"
                aria-label={`Órbita del stack: ${TOTAL} herramientas en ${GROUPS.length} áreas`}
                position="relative"
                w="100%"
                sx={{ aspectRatio: "1 / 1", touchAction: "pan-y", userSelect: "none" }}
                cursor={dragging ? "grabbing" : "grab"}
                style={{ rotateX: tiltX, rotateY: tiltY }}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHovering(true)}
                onPointerLeave={onPointerLeave}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onFocus={() => setFocusWithin(true)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) setFocusWithin(false);
                }}
              >
                {/* Halo */}
                <Box
                  aria-hidden="true"
                  position="absolute"
                  inset="8%"
                  borderRadius="full"
                  bgGradient={`radial(circle, ${halo} 0%, transparent 65%)`}
                />

                {/* Sistema que gira */}
                <MotionBox position="absolute" inset={0} style={{ rotate: angle }}>
                  <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                    {RINGS.map((ring, gi) => {
                      const lit = focusGroup === GROUPS[gi].id;
                      return (
                        <circle
                          key={gi}
                          cx="50"
                          cy="50"
                          r={ring.r * 50}
                          fill="none"
                          stroke={lit ? colors.accent : colors.ring}
                          strokeWidth={lit ? 0.4 : 0.22}
                          strokeDasharray={lit ? "none" : gi % 2 ? "0.6 1.4" : "2 1.2"}
                          style={{ transition: "stroke 0.3s ease, stroke-width 0.3s ease" }}
                        />
                      );
                    })}
                    {activePos && (
                      <line
                        x1="50"
                        y1="50"
                        x2={activePos.x}
                        y2={activePos.y}
                        stroke={colors.accent}
                        strokeWidth="0.3"
                        strokeDasharray="1 1"
                      />
                    )}
                  </svg>

                  {GROUPS.map((g, gi) =>
                    g.items.map((it, i) => {
                      const idx = GROUP_START[gi] + i;
                      const state = activeId === it.id ? "active" : focusGroup && focusGroup !== g.id ? "dim" : "idle";
                      return (
                        <Planet
                          key={it.id}
                          item={it}
                          gi={gi}
                          i={i}
                          n={g.items.length}
                          counter={counter}
                          state={state}
                          onSelect={select}
                          colors={colors}
                          index={idx}
                        />
                      );
                    }),
                  )}
                </MotionBox>

                {/* Núcleo verde (no gira) */}
                <MotionBox
                  aria-hidden="true"
                  position="absolute"
                  left="50%"
                  top="50%"
                  w={`${CORE * 100}%`}
                  h={`${CORE * 100}%`}
                  borderRadius="full"
                  bgGradient="radial(circle at 30% 25%, #3E7660 0%, green 60%, #1E3F31 100%)"
                  color="beige"
                  boxShadow="0 20px 50px -18px rgba(0,0,0,0.6), inset 0 0 0 1px rgba(232,213,163,0.25)"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  textAlign="center"
                  overflow="hidden"
                  style={{ x: "-50%", y: "-50%" }}
                  initial={{ scale: 0.4, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, ease: EASE }}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {active ? (
                      <MotionBox
                        key={active.id}
                        display="flex"
                        flexDirection="column"
                        alignItems="center"
                        gap={{ base: 1, md: 2 }}
                        px={2}
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.1 } }}
                        transition={{ duration: 0.3, ease: EASE }}
                      >
                        <Flex w={{ base: "30px", md: "44px", lg: "clamp(36px, 5.4vh, 52px)" }} h={{ base: "30px", md: "44px", lg: "clamp(36px, 5.4vh, 52px)" }} bg="beige" borderRadius="lg" p={{ base: 1, md: 1.5 }} align="center" justify="center">
                          <Image src={active.icon} alt="" maxW="100%" maxH="100%" objectFit="contain" />
                        </Flex>
                        <Text fontFamily="heading" fontWeight="700" fontSize={{ base: "xs", md: "md", xl: "lg" }} lineHeight="1.05">
                          {active.name}
                        </Text>
                      </MotionBox>
                    ) : (
                      <MotionBox key="total" exit={{ opacity: 0, transition: { duration: 0.1 } }}>
                        <Text fontFamily="heading" fontWeight="800" fontSize={{ base: "3xl", md: "5xl" }} lineHeight="1" color="yellow">
                          {TOTAL}
                        </Text>
                        <Text fontFamily="mono" fontSize={{ base: "9px", md: "xs" }} letterSpacing="0.12em" textTransform="uppercase" mt={1}>
                          herramientas
                        </Text>
                      </MotionBox>
                    )}
                  </AnimatePresence>
                </MotionBox>
              </MotionBox>
            </Box>

            {/* Controles bajo la órbita */}
            <Flex align="center" justify="center" gap={3} wrap="wrap" color={muted} fontFamily="mono" fontSize="xs">
              {!reduce && (
                <ChakraButton
                  type="button"
                  aria-pressed={paused}
                  aria-describedby={`${uid}-hint`}
                  onClick={() => setPaused((p) => !p)}
                  display="inline-flex"
                  alignItems="center"
                  gap={2}
                  minH="44px"
                  px={4}
                  borderRadius="full"
                  border="1px solid"
                  borderColor={line}
                  _hover={{ borderColor: colors.accent, color: accentToken }}
                  _focusVisible={{ outline: "2px solid", outlineColor: colors.accent, outlineOffset: "2px" }}
                >
                  <Box as="span" aria-hidden="true">{paused ? "▶" : "❚❚"}</Box>
                  {paused ? "Reanudar órbita" : "Pausar órbita"}
                </ChakraButton>
              )}
              <Text as="span" id={`${uid}-hint`}>
                <Box as="span" display={{ base: "none", lg: "inline" }}>Arrastrá para girar · </Box>
                Tocá un ícono para ver su uso
              </Text>
            </Flex>

          </Flex>
        </Grid>
      </Box>
    </MotionConfig>
  );
};

export default HabilidadesE;
