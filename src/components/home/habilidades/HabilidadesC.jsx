import { useState } from "react";
import { Box, Flex, Grid, Image, Text, chakra, useColorModeValue } from "@chakra-ui/react";
import { AnimatePresence, MotionConfig, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import HabilidadesHeader from "./HabilidadesHeader";
import { ALL_ITEMS, EASE, GROUPS, LEAD, TOTAL } from "./habilidadesContent";

/**
 * Opción C · "Índice".
 *
 * El stack como un índice tipográfico: las 19 herramientas escritas en grande,
 * una detrás de otra, con su número de orden en superíndice. Es la interacción
 * protagonista:
 * - Los filtros de arriba resaltan un área (el resto se atenúa, pero sigue a
 *   la vista: el stack completo siempre está).
 * - Al pasar el mouse, enfocar o tocar una palabra, la ficha lateral muestra
 *   el ícono, el área y para qué se usa. En desktop, además, el ícono sigue
 *   al cursor.
 */

const ChakraButton = chakra.button;

const FILTERS = [{ id: "todo", title: "Todo" }, ...GROUPS.map((g) => ({ id: g.id, title: g.title }))];

const DetailCard = ({ item }) => {
  const group = GROUPS.find((g) => g.id === item.group);
  const index = ALL_ITEMS.findIndex((i) => i.id === item.id);
  return (
    <Box
      borderRadius={{ base: "2xl", md: "3xl" }}
      bg="green"
      color="beige"
      p={{ base: 5, md: 7 }}
      position="relative"
      overflow="hidden"
      aria-live="polite"
      minH={{ base: "auto", lg: "360px" }}
    >
      <Text
        aria-hidden="true"
        position="absolute"
        display={{ base: "none", lg: "block" }}
        right="-0.04em"
        bottom="-0.24em"
        fontFamily="heading"
        fontWeight="800"
        fontSize={{ base: "7rem", lg: "9rem" }}
        lineHeight="1"
        color="transparent"
        sx={{ WebkitTextStroke: "1.5px rgba(232,213,163,0.3)" }}
        pointerEvents="none"
      >
        {String(index + 1).padStart(2, "0")}
      </Text>
      <AnimatePresence mode="wait" initial={false}>
        <MotionBox
          key={item.id}
          position="relative"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3, ease: EASE }}
          display={{ base: "flex", lg: "block" }}
          gap={5}
          alignItems="center"
        >
          <Flex
            w={{ base: "72px", lg: "96px" }}
            h={{ base: "72px", lg: "96px" }}
            borderRadius="2xl"
            bg="beige"
            align="center"
            justify="center"
            p={{ base: 3, lg: 4 }}
            flexShrink={0}
            mb={{ base: 0, lg: 8 }}
            boxShadow="0 20px 40px -20px rgba(0,0,0,0.6)"
          >
            <Image src={item.icon} alt="" maxW="100%" maxH="100%" objectFit="contain" />
          </Flex>
          <Box minW={0}>
            <Text fontFamily="mono" fontSize="xs" letterSpacing="0.15em" color="yellow" textTransform="uppercase" mb={2}>
              {group.title}
            </Text>
            <Text fontFamily="heading" fontWeight="700" fontSize={{ base: "2xl", lg: "4xl" }} lineHeight="1.05">
              {item.name}
            </Text>
            <Text fontFamily="space" fontSize={{ base: "md", lg: "lg" }} color="whiteAlpha.900" mt={2}>
              {item.use}
            </Text>
          </Box>
        </MotionBox>
      </AnimatePresence>
    </Box>
  );
};

const HabilidadesC = ({ number = "02" }) => {
  const reduce = useReducedMotion();
  const [filter, setFilter] = useState("todo");
  const [activeId, setActiveId] = useState("react");
  const [hovering, setHovering] = useState(false);
  const active = ALL_ITEMS.find((i) => i.id === activeId);

  // Ícono que sigue al cursor (solo con mouse y sin reduced motion).
  const cx = useMotionValue(0);
  const cy = useMotionValue(0);
  const sx = useSpring(cx, { stiffness: 350, damping: 30, mass: 0.6 });
  const sy = useSpring(cy, { stiffness: 350, damping: 30, mass: 0.6 });

  const colors = {
    muted: useColorModeValue("blackAlpha.700", "whiteAlpha.700"),
    accent: useColorModeValue("green", "yellow"),
    line: useColorModeValue("blackAlpha.200", "whiteAlpha.200"),
    dim: useColorModeValue("blackAlpha.300", "whiteAlpha.300"),
    chipBg: useColorModeValue("blackAlpha.50", "whiteAlpha.50"),
  };
  const chipOnColor = useColorModeValue("beige", "black");
  const chipOnBg = useColorModeValue("green", "yellow");

  // Al filtrar, si la herramienta activa queda fuera, la ficha pasa a la primera del área.
  const pickFilter = (id) => {
    setFilter(id);
    const g = GROUPS.find((x) => x.id === id);
    if (g && !g.items.some((it) => it.id === activeId)) setActiveId(g.items[0].id);
  };

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    cx.set(e.clientX - r.left);
    cy.set(e.clientY - r.top);
  };

  return (
    <MotionConfig reducedMotion="user">
      <Box
        as="section"
        id="habilidades"
        aria-labelledby="habilidades-title"
        position="relative"
        px={{ base: 4, md: 12, lg: 24 }}
        py={{ base: 20, md: 28 }}
      >
        <Box maxW="7xl" mx="auto">
          <Flex
            direction={{ base: "column", lg: "row" }}
            justify="space-between"
            align={{ base: "flex-start", lg: "flex-end" }}
            gap={{ base: 6, lg: 12 }}
            mb={{ base: 8, md: 12 }}
            px={{ base: 2, md: 0 }}
          >
            <HabilidadesHeader number={number} />
            <Text fontFamily="space" fontSize={{ base: "md", md: "lg" }} color={colors.muted} maxW={{ lg: "26rem" }}>
              {LEAD}
            </Text>
          </Flex>

          {/* Filtros por área */}
          <Flex
            role="group"
            aria-label="Resaltar por área"
            gap={2}
            wrap="wrap"
            pb={{ base: 6, md: 8 }}
            mb={{ base: 6, md: 10 }}
            borderBottom="1px solid"
            borderColor={colors.line}
          >
            {FILTERS.map((f) => {
              const on = filter === f.id;
              const count = f.id === "todo" ? TOTAL : GROUPS.find((g) => g.id === f.id).items.length;
              return (
                <ChakraButton
                  key={f.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => pickFilter(f.id)}
                  minH="44px"
                  px={4}
                  borderRadius="full"
                  border="1px solid"
                  borderColor={on ? "transparent" : colors.line}
                  bg={on ? chipOnBg : colors.chipBg}
                  color={on ? chipOnColor : undefined}
                  fontFamily="space"
                  fontWeight="600"
                  fontSize="sm"
                  display="inline-flex"
                  alignItems="center"
                  gap={2}
                  transition="background-color 0.25s ease, color 0.25s ease, border-color 0.25s ease"
                  _hover={on ? undefined : { borderColor: colors.accent }}
                  _focusVisible={{ outline: "2px solid", outlineColor: colors.accent, outlineOffset: "2px" }}
                >
                  {f.title}
                  <Text as="span" fontFamily="mono" fontSize="xs" opacity={0.75}>
                    {String(count).padStart(2, "0")}
                  </Text>
                </ChakraButton>
              );
            })}
          </Flex>

          <Grid templateColumns={{ base: "1fr", lg: "minmax(0, 8fr) minmax(0, 4fr)" }} gap={{ base: 6, lg: 12 }} alignItems="start">
            {/* Ficha: en mobile va arriba del índice para verse al tocar */}
            <Box order={{ base: 0, lg: 1 }} position={{ lg: "sticky" }} top={{ lg: "110px" }}>
              <DetailCard item={active} />
              <Text fontFamily="mono" fontSize="xs" color={colors.muted} mt={3} display={{ base: "none", lg: "block" }}>
                Pasá el mouse o tocá una herramienta.
              </Text>
              <Text fontFamily="mono" fontSize="xs" color={colors.muted} mt={3} display={{ base: "block", lg: "none" }}>
                Tocá una herramienta para ver para qué la uso.
              </Text>
            </Box>

            {/* Índice tipográfico */}
            <Box
              position="relative"
              order={{ base: 1, lg: 0 }}
              onMouseMove={onMove}
              onMouseLeave={() => setHovering(false)}
            >
              {!reduce && (
                <MotionBox
                  aria-hidden="true"
                  position="absolute"
                  top={0}
                  left={0}
                  w="64px"
                  h="64px"
                  ml="18px"
                  mt="-78px"
                  borderRadius="xl"
                  bg="beige"
                  p={2.5}
                  pointerEvents="none"
                  zIndex={2}
                  display={{ base: "none", lg: "flex" }}
                  alignItems="center"
                  justifyContent="center"
                  boxShadow="0 16px 30px -12px rgba(0,0,0,0.5)"
                  style={{ x: sx, y: sy }}
                  initial={false}
                  animate={{ opacity: hovering ? 1 : 0, scale: hovering ? 1 : 0.6, rotate: hovering ? -6 : 0 }}
                  transition={{ duration: 0.25, ease: EASE }}
                >
                  <Image src={active.icon} alt="" maxW="100%" maxH="100%" objectFit="contain" />
                </MotionBox>
              )}

              <MotionBox
                as="ul"
                listStyleType="none"
                lineHeight="1.05"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.8, ease: EASE }}
              >
                {GROUPS.map((g, gi) => {
                  const groupOn = filter === "todo" || g.id === filter;
                  return (
                    <Box as="li" key={g.id} mt={gi ? { base: 6, md: 8 } : 0}>
                      <MotionBox
                        as="p"
                        id={`hab-c-${g.id}`}
                        fontFamily="mono"
                        fontSize="xs"
                        letterSpacing="0.15em"
                        textTransform="uppercase"
                        color={colors.accent}
                        mb={{ base: 1, md: 2 }}
                        initial={false}
                        animate={{ opacity: groupOn ? 1 : 0.35 }}
                      >
                        0{gi + 1} · {g.title}
                      </MotionBox>
                      <Box as="ul" listStyleType="none" aria-labelledby={`hab-c-${g.id}`}>
                        {g.items.map((item, j) => {
                          const i = ALL_ITEMS.findIndex((it) => it.id === item.id);
                          const on = item.id === activeId;
                          return (
                            <Box as="li" key={item.id} display="inline-block" whiteSpace="nowrap">
                              <MotionBox
                                as="button"
                                type="button"
                                aria-pressed={on}
                                onMouseEnter={() => { setActiveId(item.id); setHovering(true); }}
                                onFocus={() => setActiveId(item.id)}
                                onClick={() => setActiveId(item.id)}
                                display="inline"
                                textAlign="left"
                                fontFamily="heading"
                                fontWeight="700"
                                textTransform="uppercase"
                                letterSpacing="-0.02em"
                                fontSize={{ base: "1.75rem", md: "2.75rem", xl: "3.25rem" }}
                                lineHeight={{ base: "1.4", md: "1.15" }}
                                color={on && groupOn ? colors.accent : undefined}
                                cursor="pointer"
                                borderRadius="md"
                                _focusVisible={{ outline: "2px solid", outlineColor: colors.accent, outlineOffset: "4px" }}
                                initial={false}
                                animate={{ opacity: groupOn ? 1 : 0.18 }}
                                transition={{ duration: 0.4, ease: EASE }}
                              >
                                {item.name}
                                <Box
                                  as="sup"
                                  fontFamily="mono"
                                  fontWeight="400"
                                  fontSize={{ base: "0.65rem", md: "0.8rem" }}
                                  letterSpacing="0"
                                  ml={1}
                                  top="-1.6em"
                                  color={colors.muted}
                                  aria-hidden="true"
                                >
                                  {String(i + 1).padStart(2, "0")}
                                </Box>
                              </MotionBox>
                              {j < g.items.length - 1 && (
                                <Box as="span" aria-hidden="true" color={colors.dim} fontFamily="heading" fontSize={{ base: "1.35rem", md: "2.25rem", xl: "2.75rem" }} mx={{ base: 2, md: 3 }}>
                                  /
                                </Box>
                              )}
                            </Box>
                          );
                        })}
                      </Box>
                    </Box>
                  );
                })}
              </MotionBox>
            </Box>
          </Grid>
        </Box>
      </Box>
    </MotionConfig>
  );
};

export default HabilidadesC;
