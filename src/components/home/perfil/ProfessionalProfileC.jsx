import { useEffect, useRef, useState } from "react";
import { Box, Flex, Grid, Heading, Image, Text, useColorModeValue } from "@chakra-ui/react";
import { AnimatePresence, MotionConfig, useInView, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import ledLogo from "../../../assets/led_horizontal.png";
import avatarDesk from "../../../assets/mati_avatar2.webp";
import { ALLIANCE_TAGLINE, AUDIENCE, EASE, INTRO, PARTNER, PILLARS, ROLE, TITLE } from "./perfilContent";

/**
 * Opción C · "Recorrido".
 *
 * Retoma la tarjeta verde del hero C: queda fija a la izquierda, ahora con
 * Matías trabajando en su laptop. A la derecha corren los cinco puntos de
 * cómo trabaja; el que pasa por el centro de la pantalla se enciende, el riel
 * se llena y la tarjeta muestra en qué punto va el recorrido.
 *
 * Con prefers-reduced-motion todos los puntos quedan encendidos y sin riel.
 */

const ITEMS = [
  ...PILLARS,
  { id: "alianza", title: `Junto a ${PARTNER.name}`, text: ALLIANCE_TAGLINE, partner: true },
];

/** Un punto del recorrido: avisa cuando cruza el centro del viewport. */
const Step = ({ item, index, active, onEnter, accent, muted, line }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "-45% 0px -45% 0px" });
  useEffect(() => {
    if (inView) onEnter(index);
  }, [inView, index, onEnter]);

  const on = active;
  return (
    <Box
      as="li"
      ref={ref}
      position="relative"
      py={{ base: 8, md: 12 }}
      borderBottom="1px solid"
      borderColor={line}
      _first={{ pt: { base: 2, md: 4 } }}
    >
      <Grid templateColumns={{ base: "3.25rem 1fr", md: "5rem 1fr" }} columnGap={{ base: 3, md: 6 }} alignItems="start">
        <Text
          fontFamily="heading"
          fontWeight="800"
          fontSize={{ base: "xl", md: "4xl" }}
          lineHeight="1"
          whiteSpace="nowrap"
          pt={{ base: 1, md: 0 }}
          color={on ? accent : "transparent"}
          sx={{ WebkitTextStroke: on ? "0px" : "1px var(--stroke)", transition: "color 0.4s ease" }}
          aria-hidden="true"
        >
          0{index + 1}
        </Text>
        <Box>
          <Heading
            as="h3"
            fontSize={{ base: "2xl", md: "3xl", xl: "4xl" }}
            fontWeight="700"
            lineHeight="1.1"
            letterSpacing="-0.01em"
            color={on ? undefined : muted}
            transition="color 0.4s ease"
            mb={3}
          >
            {item.title}
          </Heading>
          <Text
            fontFamily="space"
            fontSize={{ base: "md", md: "lg" }}
            lineHeight="1.65"
            color={muted}
            maxW="46ch"
          >
            {item.text}
          </Text>
          {item.partner && (
            <Flex
              mt={5}
              display="inline-flex"
              align="center"
              gap={4}
              px={5}
              py={3}
              borderRadius="xl"
              bg="background"
              border="1px solid"
              borderColor="whiteAlpha.200"
            >
              <Image src={ledLogo} alt={`${PARTNER.name}, ${PARTNER.role.toLowerCase()}`} h="22px" w="auto" loading="lazy" decoding="async" />
              <Text fontFamily="space" fontSize="xs" letterSpacing="0.14em" textTransform="uppercase" color="whiteAlpha.800">
                {PARTNER.role}
              </Text>
            </Flex>
          )}
        </Box>
      </Grid>
    </Box>
  );
};

const ProfessionalProfileC = ({ number = "01" }) => {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const listRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 55%", "end 55%"] });
  const rail = useSpring(scrollYProgress, { stiffness: 160, damping: 30, mass: 0.4 });

  const accent = useColorModeValue("green", "yellow");
  const muted = useColorModeValue("blackAlpha.700", "whiteAlpha.700");
  const line = useColorModeValue("blackAlpha.200", "whiteAlpha.200");
  const stroke = useColorModeValue("rgba(11,11,11,0.35)", "rgba(245,240,230,0.35)");

  const current = ITEMS[active];

  return (
    <MotionConfig reducedMotion="user">
      <Box
        as="section"
        id="perfil"
        aria-labelledby="perfil-title"
        position="relative"
        px={{ base: 6, md: 12, lg: 24 }}
        py={{ base: 20, md: 28 }}
        sx={{ "--stroke": stroke }}
      >
        <Grid maxW="7xl" mx="auto" templateColumns={{ base: "1fr", lg: "5fr 7fr" }} gap={{ base: 12, lg: 20 }}>
          {/* Columna fija: título + tarjeta */}
          <Box>
            <Box position={{ base: "relative", lg: "sticky" }} top={{ lg: "110px" }}>
              <Flex align="center" gap={4} mb={6}>
                <Box w={3} h={3} bg="yellow" borderRadius="full" />
                <Text fontFamily="space" fontSize="sm" letterSpacing="0.2em" fontWeight="semibold" color={accent}>
                  {number}
                </Text>
              </Flex>
              <Heading
                as="h2"
                id="perfil-title"
                fontSize={{ base: "4xl", md: "5xl" }}
                fontWeight="700"
                textTransform="uppercase"
                lineHeight="0.95"
                letterSpacing="-0.02em"
                mb={6}
              >
                {TITLE[0]}
                <br />
                {TITLE[1]}
              </Heading>
              <Text fontFamily="space" fontSize={{ base: "md", md: "lg" }} lineHeight="1.7" color={muted} mb={8} maxW="46ch">
                {INTRO}
              </Text>

              {/* Tarjeta verde: continúa la del hero */}
              <MotionBox
                position="relative"
                borderRadius={{ base: "24px", md: "28px" }}
                overflow="hidden"
                h={{ base: "300px", md: "340px", lg: "min(42vh, 380px)" }}
                bgGradient="radial(circle at 28% 30%, #3E7660 0%, green 55%, #1E3F31 100%)"
                color="beige"
                initial={{ opacity: 0, scale: 0.94 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.9, ease: EASE }}
              >
                <Box
                  aria-hidden="true"
                  position="absolute"
                  inset={0}
                  opacity={0.16}
                  bgImage="repeating-linear-gradient(115deg, transparent 0 38px, rgba(232,213,163,0.5) 38px 39px)"
                />
                <Image
                  src={avatarDesk}
                  alt="Ilustración 3D de Matías Gunsett trabajando con su laptop"
                  position="absolute"
                  right={{ base: "50%", lg: "2%" }}
                  transform={{ base: "translateX(50%)", lg: "none" }}
                  bottom={0}
                  h={{ base: "96%", lg: "94%" }}
                  w="auto"
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
                <Flex position="absolute" top={5} left={5} right={5} direction="column" gap={3} align="flex-start">
                  <Text fontFamily="space" fontSize="2xs" letterSpacing="0.22em" textTransform="uppercase" color="whiteAlpha.800">
                    {ROLE}
                  </Text>
                  {/* En qué punto va el recorrido (decorativo: el contenido está en la lista) */}
                  {!reduce && (
                    <Box aria-hidden="true" display={{ base: "none", lg: "block" }} maxW="55%">
                      <AnimatePresence mode="wait" initial={false}>
                        <MotionBox
                          key={current.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.35, ease: EASE }}
                        >
                          <Text fontFamily="heading" fontWeight="700" fontSize="2xl" lineHeight="1.1" color="yellow">
                            {current.title}
                          </Text>
                        </MotionBox>
                      </AnimatePresence>
                    </Box>
                  )}
                </Flex>
                {!reduce && (
                  <Flex aria-hidden="true" position="absolute" left={5} bottom={5} gap={1.5} display={{ base: "none", lg: "flex" }}>
                    {ITEMS.map((it, i) => (
                      <Box
                        key={it.id}
                        h="4px"
                        w={i === active ? "28px" : "10px"}
                        borderRadius="full"
                        bg={i <= active ? "yellow" : "whiteAlpha.400"}
                        transition="width 0.35s ease, background-color 0.35s ease"
                      />
                    ))}
                  </Flex>
                )}
              </MotionBox>

              <Flex gap={2} mt={5} wrap="wrap" aria-label="Con quién trabajo" role="list">
                {AUDIENCE.map((a) => (
                  <Box key={a} role="listitem" px={4} py={2} borderRadius="full" border="1px solid" borderColor={line} fontFamily="space" fontSize="sm">
                    {a}
                  </Box>
                ))}
              </Flex>
            </Box>
          </Box>

          {/* Recorrido */}
          <Box position="relative" pl={{ base: 5, md: 8 }}>
            {!reduce && (
              <Box aria-hidden="true" position="absolute" left={0} top={0} bottom={0} w="2px" bg={line}>
                <MotionBox w="100%" h="100%" bg={accent} style={{ scaleY: rail, transformOrigin: "50% 0%" }} />
              </Box>
            )}
            <Text fontFamily="space" fontSize="xs" letterSpacing="0.22em" textTransform="uppercase" color={muted} mb={{ base: 4, md: 6 }}>
              Cómo trabajo
            </Text>
            <Box as="ol" listStyleType="none" ref={listRef}>
              {ITEMS.map((item, i) => (
                <Step
                  key={item.id}
                  item={item}
                  index={i}
                  active={reduce || i === active}
                  onEnter={setActive}
                  accent={accent}
                  muted={muted}
                  line={line}
                />
              ))}
            </Box>
          </Box>
        </Grid>
      </Box>
    </MotionConfig>
  );
};

export default ProfessionalProfileC;
