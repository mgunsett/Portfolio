import { Box, Button, Flex, Image, Text } from "@chakra-ui/react";
import { useRef } from "react";
import { useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import { CoverPhone, DestacadosShell } from "./shared";
import { useCaseModal } from "./useCaseModal";
import { CASES, pad2 } from "./cases";

const N = CASES.length;

/**
 * Opción C · Pasillo (animación de scroll)
 *
 * La sección se fija y el scroll vertical la recorre de costado: un panel a
 * pantalla completa por jugador, con el apellido gigante corriendo a otra
 * velocidad (parallax), el recorte del jugador al centro y el celular con su
 * landing. Abajo, una barra marca en qué caso vas.
 *
 * Con prefers-reduced-motion no hay pin: los paneles se apilan.
 */
const Panel = ({ c, index, progress, onOpen, reduced }) => {
  // Cada panel tiene su propio tramo: centro en index / (N - 1)
  const center = N > 1 ? index / (N - 1) : 0;
  const span = N > 1 ? 1 / (N - 1) : 1;
  const nameX = useTransform(progress, [center - span, center, center + span], ["35%", "0%", "-35%"]);
  const cutY = useTransform(progress, [center - span, center, center + span], ["12%", "0%", "-6%"]);
  const phoneY = useTransform(progress, [center - span, center, center + span], ["30%", "0%", "-20%"]);

  return (
    <Box
      position="relative"
      flex="0 0 100vw"
      h={reduced ? { base: "620px", md: "640px" } : "100%"}
      overflow="hidden"
      bg={`radial-gradient(90% 80% at 50% 100%, ${c.color} 0%, transparent 70%)`}
    >
      <MotionBox
        position="absolute"
        top={{ base: "14%", md: "10%" }}
        left={0}
        right={0}
        textAlign="center"
        style={reduced ? undefined : { x: nameX }}
        aria-hidden="true"
      >
        <Text
          fontWeight="800"
          textTransform="uppercase"
          lineHeight="0.8"
          fontSize={{ base: "26vw", md: "20vw" }}
          color="transparent"
          whiteSpace="nowrap"
          sx={{ WebkitTextStroke: `2px ${c.glow}` }}
          opacity={0.5}
        >
          {c.last}
        </Text>
      </MotionBox>

      <MotionBox
        position="absolute"
        left="50%"
        bottom={0}
        h={{ base: `${52 * c.cutScale}%`, md: `${80 * c.cutScale}%` }}
        style={reduced ? { x: "-50%" } : { x: "-50%", y: cutY }}
      >
        <Image
          src={c.cutout}
          alt={c.cutoutAlt}
          h="100%"
          maxW="none"
          filter="drop-shadow(0 30px 40px rgba(0,0,0,0.55))"
          sx={{ maskImage: "linear-gradient(to bottom, #000 85%, transparent)" }}
          loading="lazy"
          draggable={false}
        />
      </MotionBox>

      <MotionBox
        position="absolute"
        right={{ base: "5%", md: "8%", xl: "12%" }}
        top={{ base: "30%", md: "22%" }}
        w={{ base: "26vw", md: "15vw", xl: "12vw" }}
        maxW="210px"
        style={reduced ? { rotate: 4 } : { y: phoneY, rotate: 4 }}
      >
        <CoverPhone player={c} w="100%" />
      </MotionBox>

      <Flex
        position="absolute"
        left={{ base: "6%", md: "8%", xl: "12%" }}
        bottom={{ base: 0, md: "14%" }}
        right={{ base: 0, md: "auto" }}
        pb={{ base: "16%", md: 0 }}
        pt={{ base: 16, md: 0 }}
        pr={{ base: "6%", md: 0 }}
        bg={{ base: "linear-gradient(to top, rgba(11,11,11,0.95) 60%, transparent)", md: "none" }}
        direction="column"
        align="flex-start"
        gap={2}
        maxW={{ base: "none", md: "300px" }}
        zIndex={2}
      >
        <Text fontFamily="space" fontSize="xs" letterSpacing="0.2em" color="yellow">
          {pad2(index + 1)} / {pad2(N)}
        </Text>
        <Text fontWeight="800" fontSize={{ base: "2xl", md: "4xl" }} textTransform="uppercase" lineHeight="1" color="beige">
          {c.first} {c.last}
        </Text>
        <Text fontFamily="space" fontSize="xs" letterSpacing="0.15em" textTransform="uppercase" color="whiteAlpha.700">
          {c.info.position} · {c.info.club} · #{c.info.number}
        </Text>
        <Text fontFamily="space" fontSize="11px" px={2.5} py={1} borderRadius="full" bg="rgba(232,213,163,0.16)" color="yellow">
          ★ {c.tag}
        </Text>
        <Button
          mt={2}
          onClick={() => onOpen(c)}
          minH="44px"
          borderRadius="full"
          bg="yellow"
          color="background"
          fontFamily="space"
          fontWeight="bold"
          _hover={{ bg: "beige" }}
        >
          Ver caso
        </Button>
      </Flex>
    </Box>
  );
};

const OptionC = () => {
  const reduced = useReducedMotion();
  const { open, modal } = useCaseModal();
  const trackRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.5 });
  // Un respiro al principio y al final del pin
  const travel = useTransform(progress, [0.06, 0.94], [0, 1], { clamp: true });
  const x = useTransform(travel, (v) => `${-v * (N - 1) * 100}vw`);

  return (
    <DestacadosShell subtitle="Algunas de las landings más visitadas hoy. Scrolleá para pasar de un caso al otro." modal={modal}>
      <Box
        ref={trackRef}
        position="relative"
        h={reduced ? "auto" : `${N * 110}vh`}
        mt={{ base: 8, md: 10 }}
        mx={{ base: -6, md: -12, lg: -24 }}
      >
        <Box
          position={reduced ? "relative" : "sticky"}
          top={0}
          h={reduced ? "auto" : "100vh"}
          w="100vw"
          ml="calc(50% - 50vw)"
          overflow="hidden"
        >
          <MotionBox display="flex" flexDirection={reduced ? "column" : "row"} h="100%" style={reduced ? undefined : { x }}>
            {CASES.map((c, i) => (
              <Panel key={c.slug} c={c} index={i} progress={travel} onOpen={open} reduced={reduced} />
            ))}
          </MotionBox>
          {!reduced && (
            <Flex position="absolute" left="50%" bottom={{ base: 3, md: 6 }} transform="translateX(-50%)" align="center" gap={3} aria-hidden="true">
              {CASES.map((c, i) => (
                <Text key={c.slug} fontFamily="space" fontSize="10px" letterSpacing="0.2em" color="whiteAlpha.600" textTransform="uppercase" display={{ base: "none", md: "block" }}>
                  {pad2(i + 1)}
                </Text>
              ))}
              <Box w={{ base: "120px", md: "200px" }} h="2px" bg="whiteAlpha.300" position="relative" overflow="hidden">
                <MotionBox position="absolute" inset={0} bg="yellow" style={{ scaleX: travel, transformOrigin: "left" }} />
              </Box>
            </Flex>
          )}
        </Box>
      </Box>
    </DestacadosShell>
  );
};

export default OptionC;
