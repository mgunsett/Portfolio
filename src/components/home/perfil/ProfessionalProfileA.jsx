import { useRef } from "react";
import { Box, Flex, Grid, Heading, Image, Text, useColorModeValue } from "@chakra-ui/react";
import {
  MotionConfig, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform,
} from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import ledLogo from "../../../assets/led_horizontal.png";
import { ALLIANCE_TAGLINE, AUDIENCE, EASE, MANIFESTO, PARTNER, PILLARS, TITLE } from "./perfilContent";

/**
 * Opción A · "Manifiesto".
 *
 * Sigue el ritmo del hero C: la sección queda fijada y, con el scroll, la
 * frase central del perfil se "enciende" palabra por palabra; las palabras
 * clave (difusión, negociación, marca personal) toman el color de acento y se
 * subrayan. Al soltarse el pin aparece el detalle: quién es, cómo trabaja y
 * la alianza con LED Sports.
 *
 * Con prefers-reduced-motion no hay pin: la frase se muestra completa.
 */

const MotionSpan = motion.span;
const START = 0.08;
const END = 0.78;

/** Una palabra del manifiesto: pasa de apagada a encendida en su tramo del scroll. */
const Word = ({ progress, i, total, word, hl, accent, dim }) => {
  const step = (END - START) / total;
  const from = START + i * step;
  const to = from + step * 2.2;
  const opacity = useTransform(progress, [from, to], [dim, 1], { clamp: true });
  const lineScale = useTransform(progress, [from + step, to + step], [0, 1], { clamp: true });

  return (
    <Box as="span" position="relative" display="inline-block" mr="0.26em" color={hl ? accent : undefined}>
      <MotionSpan style={{ opacity }}>{word}</MotionSpan>
      {hl && (
        <MotionBox
          as="span"
          aria-hidden="true"
          position="absolute"
          left={0}
          right={word.endsWith(",") || word.endsWith(".") ? "0.35em" : 0}
          bottom="0.02em"
          h={{ base: "2px", md: "4px" }}
          bg={accent}
          borderRadius="full"
          style={{ scaleX: lineScale, transformOrigin: "0% 50%" }}
        />
      )}
    </Box>
  );
};

/** Entrada simple al viewport para el bloque de detalle. */
const Reveal = ({ delay = 0, children, ...props }) => (
  <MotionBox
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.3 }}
    transition={{ duration: 0.7, ease: EASE, delay }}
    {...props}
  >
    {children}
  </MotionBox>
);

const ProfessionalProfileA = ({ number = "01" }) => {
  const reduce = useReducedMotion();
  const trackRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 160, damping: 30, mass: 0.4 });
  const done = useMotionValue(1);
  const progress = reduce ? done : smooth;

  const accent = useColorModeValue("green", "yellow");
  const muted = useColorModeValue("blackAlpha.700", "whiteAlpha.700");
  const line = useColorModeValue("blackAlpha.200", "whiteAlpha.200");
  const stroke = useColorModeValue("rgba(11,11,11,0.08)", "rgba(245,240,230,0.07)");
  const dim = useColorModeValue(0.16, 0.14);
  const glowColor = useColorModeValue("rgba(45,90,71,0.16)", "rgba(45,90,71,0.35)");

  const barScale = useTransform(progress, [START, END], [0, 1], { clamp: true });
  const bigY = useTransform(progress, [0, 1], ["12%", "-12%"]);
  const glow = useTransform(progress, [0, 0.6], [0.35, 1], { clamp: true });

  return (
    <MotionConfig reducedMotion="user">
      <Box as="section" id="perfil" aria-labelledby="perfil-title" position="relative">
        {/* --- Escena fijada: el manifiesto --- */}
        <Box ref={trackRef} position="relative" h={reduce ? "auto" : { base: "190vh", md: "230vh" }}>
          <Flex
            position={reduce ? "relative" : "sticky"}
            top={0}
            h={reduce ? "auto" : "100svh"}
            minH={{ base: "640px", md: "600px" }}
            direction="column"
            justify="center"
            overflow="hidden"
            px={{ base: 6, md: 12, lg: 24 }}
            py={{ base: 24, md: 20 }}
          >
            {/* Resplandor verde que crece: continúa la tarjeta del hero */}
            <MotionBox
              aria-hidden="true"
              position="absolute"
              left="-20%"
              top="10%"
              w="70%"
              h="80%"
              bgGradient={`radial(closest-side, ${glowColor}, transparent)`}
              style={{ opacity: glow }}
              pointerEvents="none"
            />
            {/* Número gigante en contorno */}
            <Box
              aria-hidden="true"
              position="absolute"
              right={{ base: "-6%", md: "2%" }}
              top={{ base: "auto", md: "50%" }}
              bottom={{ base: "4%", md: "auto" }}
              transform={{ base: "none", md: "translateY(-50%)" }}
              pointerEvents="none"
              userSelect="none"
            >
              <MotionBox
                fontFamily="heading"
                fontWeight="800"
                fontSize={{ base: "48vw", md: "30vw" }}
                lineHeight="0.8"
                color="transparent"
                sx={{ WebkitTextStroke: `1px ${stroke}` }}
                style={{ y: bigY }}
              >
                {number}
              </MotionBox>
            </Box>

            <Box maxW="7xl" mx="auto" w="100%" position="relative">
              <Flex align="center" gap={4} mb={{ base: 8, md: 12 }}>
                <Box w={3} h={3} bg="yellow" borderRadius="full" flexShrink={0} />
                <Text fontFamily="space" fontSize="sm" letterSpacing="0.2em" fontWeight="semibold" color={accent}>
                  {number}
                </Text>
                <Box w={{ base: 6, md: 10 }} h="1px" bg={line} display={{ base: "none", sm: "block" }} />
                <Heading
                  as="h2"
                  id="perfil-title"
                  fontSize={{ base: "md", md: "lg" }}
                  fontWeight="700"
                  textTransform="uppercase"
                  letterSpacing="0.14em"
                >
                  {TITLE.join(" ")}
                </Heading>
              </Flex>

              <Text
                as="p"
                fontFamily="heading"
                fontWeight="700"
                fontSize={{ base: "8.4vw", md: "5.2vw", xl: "min(5.4vw, 5.6rem)" }}
                lineHeight={{ base: "1.12", md: "1.06" }}
                letterSpacing="-0.025em"
                maxW="22ch"
              >
                {MANIFESTO.map(({ w, hl }, i) => (
                  <Word key={`${w}-${i}`} progress={progress} i={i} total={MANIFESTO.length} word={w} hl={hl} accent={accent} dim={dim} />
                ))}
              </Text>

              {!reduce && (
                <Flex align="center" gap={4} mt={{ base: 10, md: 14 }} aria-hidden="true">
                  <Box position="relative" w={{ base: "120px", md: "200px" }} h="2px" bg={line} overflow="hidden">
                    <MotionBox position="absolute" inset={0} bg={accent} style={{ scaleX: barScale, transformOrigin: "0% 50%" }} />
                  </Box>
                  <Text fontFamily="space" fontSize="xs" letterSpacing="0.3em" textTransform="uppercase" color={muted}>
                    Seguí bajando
                  </Text>
                </Flex>
              )}
            </Box>
          </Flex>
        </Box>

        {/* --- Detalle: quién, cómo y con quién --- */}
        <Box px={{ base: 6, md: 12, lg: 24 }} pt={{ base: 8, md: 4 }} pb={{ base: 24, md: 32 }}>
          <Grid maxW="7xl" mx="auto" templateColumns={{ base: "1fr", lg: "5fr 7fr" }} gap={{ base: 12, lg: 20 }}>
            <Reveal>
              <Text fontFamily="space" fontSize="xs" letterSpacing="0.22em" textTransform="uppercase" color={muted} mb={5}>
                Quién soy
              </Text>
              <Text fontSize={{ base: "xl", md: "2xl" }} fontWeight="600" lineHeight="1.35" mb={5}>
                Desarrollador front-end especializado en presencia digital para el deporte profesional.
              </Text>
              <Text fontFamily="space" fontSize={{ base: "md", md: "lg" }} color={muted} lineHeight="1.7">
                Trabajo junto a {PARTNER.name} y de forma directa con jugadores y representantes.
              </Text>
              <Flex gap={2} mt={8} wrap="wrap">
                {AUDIENCE.map((a) => (
                  <Box
                    key={a}
                    px={4}
                    py={2}
                    borderRadius="full"
                    border="1px solid"
                    borderColor={line}
                    fontFamily="space"
                    fontSize="sm"
                  >
                    {a}
                  </Box>
                ))}
              </Flex>
            </Reveal>

            <Box>
              <Text fontFamily="space" fontSize="xs" letterSpacing="0.22em" textTransform="uppercase" color={muted} mb={5}>
                Cómo trabajo
              </Text>
              <Box as="ol" listStyleType="none" borderTop="1px solid" borderColor={line}>
                {PILLARS.slice(1).map((p, i) => (
                  <Reveal as="li" key={p.id} delay={0.08 * i}>
                    <Grid
                      templateColumns={{ base: "2.5rem 1fr", md: "3rem 14rem 1fr" }}
                      columnGap={{ base: 3, md: 6 }}
                      rowGap={1}
                      py={{ base: 5, md: 6 }}
                      borderBottom="1px solid"
                      borderColor={line}
                      alignItems="baseline"
                    >
                      <Text fontFamily="space" fontSize="sm" color={accent} fontWeight="bold">
                        0{i + 1}
                      </Text>
                      <Text fontSize={{ base: "lg", md: "xl" }} fontWeight="700">
                        {p.title}
                      </Text>
                      <Text
                        gridColumn={{ base: "2", md: "3" }}
                        fontFamily="space"
                        fontSize={{ base: "sm", md: "md" }}
                        color={muted}
                        lineHeight="1.6"
                      >
                        {p.text}
                      </Text>
                    </Grid>
                  </Reveal>
                ))}
              </Box>

              <Reveal delay={0.2} mt={8}>
                <Flex
                  direction={{ base: "column", sm: "row" }}
                  align={{ base: "flex-start", sm: "center" }}
                  gap={{ base: 4, sm: 6 }}
                  p={{ base: 5, md: 6 }}
                  borderRadius="2xl"
                  bg="background"
                  color="beige"
                  border="1px solid"
                  borderColor="whiteAlpha.200"
                >
                  <Image src={ledLogo} alt={`${PARTNER.name}, ${PARTNER.role.toLowerCase()}`} h={{ base: "22px", md: "26px" }} w="auto" loading="lazy" decoding="async" />
                  <Box w={{ base: "40px", sm: "1px" }} h={{ base: "1px", sm: "40px" }} bg="whiteAlpha.300" flexShrink={0} />
                  <Text fontFamily="space" fontSize={{ base: "sm", md: "md" }} color="whiteAlpha.800">
                    {ALLIANCE_TAGLINE}
                  </Text>
                </Flex>
              </Reveal>
            </Box>
          </Grid>
        </Box>
      </Box>
    </MotionConfig>
  );
};

export default ProfessionalProfileA;
