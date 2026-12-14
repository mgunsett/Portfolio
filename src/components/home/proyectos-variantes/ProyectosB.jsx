import { useRef, useState } from "react";
import {
  Box, Flex, Grid, Image, Text, VisuallyHidden, useBreakpointValue, useColorModeValue, useMediaQuery,
} from "@chakra-ui/react";
import {
  AnimatePresence, MotionConfig, useMotionValue, useReducedMotion, useSpring, useTransform, useVelocity,
} from "framer-motion";
import { FiArrowUpRight } from "react-icons/fi";
import { MotionBox } from "../../ui/Motion";
import ModalProyects from "../../casos/ModalProyects.jsx";
import ProyectosHeader from "./ProyectosHeader";
import { EASE, LEAD, PROJECTS, TOTAL, YEAR_RANGE } from "./proyectosContent";
import { useProjectModal } from "./useProjectModal";

/**
 * Opción B · "Índice".
 *
 * Editorial y tipográfica: los proyectos como un índice de revista, con el
 * nombre en Syne a gran escala. La interacción es la protagonista: al pasar
 * el mouse, la fila se llena de verde de abajo hacia arriba y la captura del
 * sitio aparece flotando junto al cursor (lo sigue con resorte y se inclina
 * con la velocidad). Las demás filas se apagan para dejar un solo foco.
 *
 * - Teclado: el foco hace lo mismo que el hover y la captura se ancla a la fila.
 * - Touch (sin hover): cada fila muestra su miniatura; el tap abre el modal.
 * - prefers-reduced-motion: sin seguimiento ni inclinación; fundidos simples.
 */

const PREVIEW_W = { lg: 360, xl: 400 };

const ProyectosB = ({ number = "03" }) => {
  const reduce = useReducedMotion();
  const [finePointer] = useMediaQuery("(hover: hover) and (pointer: fine)", { ssr: false });
  const isLg = useBreakpointValue({ base: false, lg: true }, { ssr: false });
  // La captura flotante solo tiene sentido con mouse y en pantallas anchas.
  const canHover = finePointer && Boolean(isLg);
  const modal = useProjectModal();

  const listRef = useRef(null);
  const [active, setActive] = useState(null);

  // Posición de la captura flotante (relativa a la lista) con resorte.
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.5 });
  const vx = useVelocity(sx);
  const rotate = useTransform(vx, [-1600, 0, 1600], [-7, 0, 7], { clamp: true });

  const previewSize = () => {
    const w = window.innerWidth >= 1280 ? PREVIEW_W.xl : PREVIEW_W.lg;
    return { w, h: w * 0.625 };
  };

  const place = (px, py, jump) => {
    const rect = listRef.current?.getBoundingClientRect();
    if (!rect) return;
    const { w, h } = previewSize();
    const nx = Math.max(0, Math.min(rect.width - w, px));
    const ny = Math.max(-h * 0.35, Math.min(rect.height - h * 0.65, py));
    if (jump || reduce) {
      x.jump(nx);
      y.jump(ny);
      sx.jump(nx);
      sy.jump(ny);
    } else {
      x.set(nx);
      y.set(ny);
    }
  };

  const onMove = (e) => {
    if (!canHover) return;
    const rect = listRef.current.getBoundingClientRect();
    const { h } = previewSize();
    // La captura va a la derecha del cursor, centrada en altura.
    place(e.clientX - rect.left + 32, e.clientY - rect.top - h / 2, active === null);
  };

  /** Con teclado no hay cursor: la captura se ancla a la derecha de la fila. */
  const onRowFocus = (i, el) => {
    setActive(i);
    if (!canHover || !listRef.current) return;
    const rect = listRef.current.getBoundingClientRect();
    const row = el.getBoundingClientRect();
    const { w, h } = previewSize();
    place(rect.width - w - 96, row.top - rect.top + row.height / 2 - h / 2, true);
  };

  const accent = useColorModeValue("green", "yellow");
  const muted = useColorModeValue("blackAlpha.700", "whiteAlpha.700");
  const line = useColorModeValue("blackAlpha.300", "whiteAlpha.300");
  const ringBg = useColorModeValue("blackAlpha.100", "whiteAlpha.100");

  const showPreview = canHover && active !== null;
  const dimOthers = canHover && active !== null;

  return (
    <MotionConfig reducedMotion="user">
      <Box as="section" id="proyectos" aria-labelledby="proyectos-title" px={{ base: 4, md: 12, xl: 24 }} py={{ base: 20, md: 28 }} overflowX="clip">
        <Box maxW="7xl" mx="auto">
          {/* Encabezado: título a la izquierda, bajada y conteo a la derecha */}
          <Grid
            templateColumns={{ base: "1fr", lg: "1fr 1fr" }}
            gap={{ base: 6, lg: 12 }}
            alignItems="end"
            mb={{ base: 10, md: 14 }}
            px={{ base: 2, md: 0 }}
          >
            <ProyectosHeader number={number} />
            <Box>
              <Text fontFamily="space" fontSize={{ base: "md", md: "lg" }} color={muted} maxW="52ch">
                {LEAD}
              </Text>
              <Text fontFamily="mono" fontSize="xs" letterSpacing="0.08em" color={accent} mt={4}>
                {String(TOTAL).padStart(2, "0")} proyectos · {YEAR_RANGE}
              </Text>
            </Box>
          </Grid>

          {/* Índice */}
          <Box
            ref={listRef}
            position="relative"
            onPointerMove={onMove}
            onPointerLeave={() => canHover && setActive(null)}
          >
            <Box as="ul" listStyleType="none" m={0} p={0} borderBottom="1px solid" borderColor={line}>
              {PROJECTS.map((p, i) => {
                const on = active === i;
                return (
                  <Box as="li" key={p.slug} borderTop="1px solid" borderColor={line}>
                    <Box as="h3" m={0} fontSize="inherit" fontWeight="inherit">
                    <Box
                      as="button"
                      type="button"
                      onClick={() => modal.open(p)}
                      onPointerEnter={() => canHover && setActive(i)}
                      onFocus={(e) => onRowFocus(i, e.currentTarget)}
                      onBlur={() => setActive(null)}
                      position="relative"
                      display="block"
                      w="100%"
                      textAlign="left"
                      overflow="hidden"
                      cursor="pointer"
                      opacity={dimOthers && !on ? 0.38 : 1}
                      transition="opacity 0.35s ease"
                      _focusVisible={{ outline: "2px solid", outlineColor: accent, outlineOffset: "-2px" }}
                    >
                      {/* Relleno verde de abajo hacia arriba */}
                      <Box
                        position="absolute"
                        inset={0}
                        bg="green"
                        transformOrigin="50% 100%"
                        transform={on ? "scaleY(1)" : "scaleY(0)"}
                        transition="transform 0.5s cubic-bezier(0.22,1,0.36,1)"
                        aria-hidden="true"
                      />
                      <Grid
                        position="relative"
                        templateColumns={{
                          base: "1fr auto",
                          lg: canHover ? "64px 1fr 230px 64px 48px" : "64px 1fr 200px 64px 150px",
                        }}
                        templateAreas={{
                          base: `"meta thumb" "name thumb"`,
                          lg: `"idx name cat year end"`,
                        }}
                        alignItems="center"
                        columnGap={{ base: 4, lg: 6 }}
                        rowGap={1}
                        py={{ base: 5, md: 6, lg: 7 }}
                        px={{ base: 2, md: 4, lg: 6 }}
                        color={on ? "beige" : "inherit"}
                        transition="color 0.3s ease"
                      >
                        {/* Mobile: índice, categoría y año en una línea */}
                        <Flex gridArea="meta" display={{ base: "flex", lg: "none" }} gap={2} fontFamily="mono" fontSize="11px" color={on ? "yellow" : accent} minW={0}>
                          <Text as="span">{p.index}</Text>
                          <Text as="span" noOfLines={1}>· {p.category}</Text>
                          <Text as="span" flexShrink={0}>· {p.year}</Text>
                        </Flex>

                        <Text gridArea="idx" display={{ base: "none", lg: "block" }} fontFamily="mono" fontSize="sm" color={on ? "yellow" : accent}>
                          {p.index}
                        </Text>

                        <Text
                          as="span"
                          gridArea="name"
                          fontFamily="heading"
                          fontWeight="700"
                          textTransform="uppercase"
                          letterSpacing="-0.02em"
                          lineHeight="0.95"
                          fontSize={{ base: "clamp(1.5rem, 7vw, 2.5rem)", md: "4xl", lg: "clamp(2rem, 3.1vw, 3.5rem)" }}
                          transform={on && !reduce ? "translateX(16px)" : "none"}
                          transition="transform 0.5s cubic-bezier(0.22,1,0.36,1)"
                          noOfLines={{ base: 2, lg: 1 }}
                        >
                          {p.name}
                        </Text>

                        <Text
                          gridArea="cat"
                          display={{ base: "none", lg: "block" }}
                          fontFamily="space"
                          fontSize="xs"
                          letterSpacing="0.16em"
                          textTransform="uppercase"
                          color={on ? "beige" : muted}
                        >
                          {p.category}
                        </Text>

                        <Text gridArea="year" display={{ base: "none", lg: "block" }} fontFamily="mono" fontSize="sm" color={on ? "beige" : muted}>
                          {p.year}
                        </Text>

                        {/* Fin de fila: flecha (con hover) o miniatura (touch) */}
                        <Box gridArea={{ base: "thumb", lg: "end" }} justifySelf="end">
                          {canHover ? (
                            <Flex
                              w="44px"
                              h="44px"
                              borderRadius="full"
                              align="center"
                              justify="center"
                              bg={on ? "yellow" : ringBg}
                              color={on ? "background" : "inherit"}
                              transform={on && !reduce ? "rotate(45deg)" : "none"}
                              transition="all 0.4s cubic-bezier(0.22,1,0.36,1)"
                              aria-hidden="true"
                            >
                              <FiArrowUpRight />
                            </Flex>
                          ) : null}
                          <Box
                            display={canHover ? "none" : "block"}
                            w={{ base: "92px", md: "150px" }}
                            borderRadius="lg"
                            overflow="hidden"
                            border="1px solid"
                            borderColor={line}
                            sx={{ aspectRatio: "16 / 10" }}
                          >
                            <Image
                              src={p.cover}
                              alt=""
                              w="100%"
                              h="100%"
                              objectFit="cover"
                              objectPosition="top center"
                              loading="eager"
                              decoding="async"
                            />
                          </Box>
                        </Box>
                      </Grid>
                      <VisuallyHidden>, {p.title}. Abrir vista previa</VisuallyHidden>
                    </Box>
                    </Box>
                  </Box>
                );
              })}
            </Box>

            {/* Captura flotante que sigue al cursor (decorativa: la fila ya nombra el proyecto) */}
            {canHover && (
              <MotionBox
                aria-hidden="true"
                position="absolute"
                top={0}
                left={0}
                zIndex={5}
                pointerEvents="none"
                w={{ lg: `${PREVIEW_W.lg}px`, xl: `${PREVIEW_W.xl}px` }}
                style={{ x: sx, y: sy, rotate: reduce ? 0 : rotate }}
              >
                <MotionBox
                  initial={false}
                  animate={showPreview ? { opacity: 1, scale: 1 } : { opacity: 0, scale: reduce ? 1 : 0.85 }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  <Box
                    position="relative"
                    borderRadius="xl"
                    overflow="hidden"
                    bg="surface"
                    boxShadow="0 30px 70px -20px rgba(0,0,0,0.65)"
                    border="1px solid"
                    borderColor="whiteAlpha.300"
                    sx={{ aspectRatio: "16 / 10" }}
                  >
                    <AnimatePresence initial={false}>
                      {active !== null && (
                        <MotionBox
                          key={PROJECTS[active].slug}
                          position="absolute"
                          inset={0}
                          initial={reduce ? { opacity: 0 } : { clipPath: "inset(100% 0% 0% 0%)", zIndex: 2 }}
                          animate={reduce ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)", zIndex: 2 }}
                          exit={{ zIndex: 1, opacity: 0, transition: { zIndex: { duration: 0 }, opacity: { delay: 0.5, duration: 0.01 } } }}
                          transition={{ duration: 0.5, ease: EASE }}
                        >
                          <Image
                            src={PROJECTS[active].cover}
                            alt=""
                            w="100%"
                            h="100%"
                            objectFit="cover"
                            objectPosition="top center"
                          />
                        </MotionBox>
                      )}
                    </AnimatePresence>
                  </Box>
                  {active !== null && (
                    <Flex
                      mt={2}
                      align="center"
                      justify="space-between"
                      gap={3}
                      px={3}
                      py={2}
                      borderRadius="lg"
                      bg="yellow"
                      color="background"
                      fontFamily="mono"
                      fontSize="xs"
                    >
                      <Text as="span" noOfLines={1}>{PROJECTS[active].host}</Text>
                      <Text as="span" flexShrink={0} fontWeight="700">Ver proyecto →</Text>
                    </Flex>
                  )}
                </MotionBox>
              </MotionBox>
            )}
          </Box>

          <Text fontFamily="space" fontSize="sm" color={muted} mt={6} px={{ base: 2, md: 0 }}>
            {canHover ? "Pasá el mouse para ver cada web; hacé click para abrirla en vivo." : "Tocá un proyecto para ver la web en vivo."}
          </Text>
        </Box>
      </Box>
      <ModalProyects isOpen={modal.isOpen} onClose={modal.close} project={modal.project} />
    </MotionConfig>
  );
};

export default ProyectosB;
