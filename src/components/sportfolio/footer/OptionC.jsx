import { Box, Flex, Grid, Heading, Image, Text, useColorModeValue } from "@chakra-ui/react";
import { motion, useReducedMotion } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import { EASE, NO_MOTION, RIGHTS, SOCIALS, focusRing } from "./constants";
import { NavAnchor, PartnerLink, SocialIcon, SocialLink, SwitchLink } from "./shared";
import { useFooter } from "./useFooter";

/*
 * C · Línea de fondo
 *
 * La página termina donde termina la cancha. El footer es el último tramo
 * visto desde arriba: el césped cortado en franjas, la medialuna, el área
 * grande, el área chica y la línea de fondo con el arco. Cada cosa vive en su
 * lugar de la cancha: el logo en la medialuna, los links dentro del área, el
 * partner en el punto penal, las redes en el área chica y los derechos detrás
 * de la línea, junto a la red.
 *
 * Al entrar en pantalla las líneas se pintan como lo haría el canchero
 * (primero la de fondo, después los laterales del área, el frente y la
 * medialuna). Con prefers-reduced-motion ya están pintadas.
 */

const MotionPath = motion.path;

const useTokens = () => ({
  bg: useColorModeValue("claro", "background"),
  fg: useColorModeValue("background", "beige"),
  muted: useColorModeValue("blackAlpha.700", "whiteAlpha.700"),
  accent: useColorModeValue("green", "yellow"),
  chalk: useColorModeValue("green", "whiteAlpha.400"),
  stripe: useColorModeValue("rgba(45,90,71,0.07)", "rgba(45,90,71,0.16)"),
});

/* Orden de pintado de cada línea (en segundos). */
const PAINT = { goal: 0, sides: 0.35, front: 0.75, arc: 1.05, small: 0.55, corners: 0.2, content: 0.9 };

const draw = (delay, axis = "x") => ({
  hidden: { [axis === "x" ? "scaleX" : "scaleY"]: 0 },
  show: { [axis === "x" ? "scaleX" : "scaleY"]: 1, transition: { duration: 0.45, delay, ease: EASE } },
});
const fade = (delay) => ({
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, delay, ease: EASE } },
});
const stroke = (delay) => ({
  hidden: { pathLength: 0 },
  show: { pathLength: 1, transition: { duration: 0.6, delay, ease: "easeInOut" } },
});

/** Una línea de cal: una caja de 2px que se "pinta" escalando desde un extremo. */
const Chalk = ({ v, color, origin, ...props }) => (
  <MotionBox position="absolute" bg={color} variants={v} style={{ transformOrigin: origin }} aria-hidden="true" {...props} />
);

const H2 = ({ children, color, ...props }) => (
  <Heading as="h2" fontFamily="space" fontSize="11px" fontWeight="700" letterSpacing="0.24em" textTransform="uppercase" color={color} {...props}>
    {children}
  </Heading>
);

const OptionC = () => {
  const reduced = useReducedMotion();
  const t = useTokens();
  const { links, switchTo, year, name, logo, isDark } = useFooter();

  /* Pelota que aparece delante del link activo. */
  const ball = {
    "& .ball": { transform: "scale(0)", transition: "transform 0.2s ease" },
    "&:hover .ball, &:focus-visible .ball": { transform: "scale(1)" },
    "&:hover": { color: t.accent, textDecoration: "none" },
    ...NO_MOTION,
  };

  return (
    <MotionBox
      as="footer"
      position="relative"
      overflow="hidden"
      mt={0}
      bg={t.bg}
      color={t.fg}
      pt={{ base: 14, md: 20 }}
      initial={reduced ? false : "hidden"}
      whileInView="show"
      animate={reduced ? "show" : undefined}
      viewport={{ once: true, amount: 0.25 }}
      sx={{
        isolation: "isolate",
        // Césped cortado en franjas horizontales; arriba se funde con el fondo
        // de la página para que el contrato no quede cortado por una banda.
        "&::before": {
          content: '""',
          position: "absolute",
          inset: 0,
          zIndex: -1,
          pointerEvents: "none",
          backgroundImage: `repeating-linear-gradient(180deg, ${t.stripe} 0 56px, transparent 56px 112px)`,
          maskImage: "linear-gradient(180deg, transparent 0, #000 180px)",
        },
      }}
    >
      <Box maxW="5xl" mx="auto" px={{ base: 5, md: 10 }}>
        {/* Nombre sobre la medialuna */}
        <MotionBox variants={fade(PAINT.content)} textAlign="center">
          <Text fontFamily="heading" fontWeight="800" fontSize={{ base: "md", md: "lg" }}>
            {name}
          </Text>
        </MotionBox>

        {/* Medialuna con el logo */}
        <Box position="relative" mx="auto" mt={5} w={{ base: "176px", md: "220px" }} h={{ base: "72px", md: "88px" }}>
          <Box as="svg" viewBox="0 0 220 88" preserveAspectRatio="none" position="absolute" inset={0} w="100%" h="100%" overflow="visible" aria-hidden="true" color={t.chalk}>
            <MotionPath d="M2 88 A 108 86 0 0 1 218 88" fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" variants={stroke(PAINT.arc)} />
          </Box>
          <MotionBox variants={fade(PAINT.content)} position="absolute" left={0} right={0} bottom={2} display="flex" justifyContent="center">
            <Image src={logo} alt={name} boxSize={{ base: "52px", md: "60px" }} loading="lazy" decoding="async" />
          </MotionBox>
        </Box>

        {/* Área grande: frente arriba, laterales hasta la línea de fondo */}
        <Box position="relative" mx="auto" w={{ base: "100%", md: "92%", lg: "820px" }} px={{ base: 4, md: 10 }} pt={{ base: 8, md: 10 }}>
          <Chalk v={draw(PAINT.front)} color={t.chalk} origin="50% 50%" top={0} left={0} right={0} h="2px" />
          <Chalk v={draw(PAINT.sides, "y")} color={t.chalk} origin="50% 100%" top={0} bottom={0} left={0} w="2px" />
          <Chalk v={draw(PAINT.sides, "y")} color={t.chalk} origin="50% 100%" top={0} bottom={0} right={0} w="2px" />

          {/* Links dentro del área */}
          <MotionBox as="nav" aria-label="Secciones de Sportfolio" variants={fade(PAINT.content + 0.1)}>
            <H2 color={t.muted} textAlign="center" mb={3}>
              Links
            </H2>
            <Grid as="ul" listStyleType="none" templateColumns={{ base: "repeat(2, minmax(0, 1fr))", md: "repeat(4, minmax(0, 1fr))" }} columnGap={{ base: 3, md: 4 }} justifyItems="start">
              {links.map((link) => (
                <Box as="li" key={link.id} w="100%">
                  <NavAnchor
                    id={link.id}
                    display="flex"
                    alignItems="center"
                    gap={2}
                    minH="44px"
                    fontWeight="600"
                    fontSize={{ base: "sm", md: "md" }}
                    transition="color 0.2s ease"
                    _focusVisible={focusRing(t.accent)}
                    sx={ball}
                  >
                    <Box as="span" position="relative" boxSize="10px" flexShrink={0} aria-hidden="true">
                      <Box as="span" position="absolute" inset={0} borderRadius="full" border="1.5px solid" borderColor={t.muted} />
                      <Box as="span" className="ball" position="absolute" inset={0} borderRadius="full" bg={t.accent} />
                    </Box>
                    <Box as="span" fontFamily="space" fontSize="xs" color={t.muted} aria-hidden="true">
                      {link.number}
                    </Box>
                    {link.label}
                  </NavAnchor>
                </Box>
              ))}
              <Box as="li" w="100%">
                <SwitchLink
                  to={switchTo.to}
                  display="flex"
                  alignItems="center"
                  gap={2}
                  minH="44px"
                  fontWeight="800"
                  fontSize={{ base: "sm", md: "md" }}
                  color={t.accent}
                  _hover={{ textDecoration: "none", "& .arrow": { transform: "translateX(4px)" } }}
                  _focusVisible={focusRing(t.accent)}
                  sx={NO_MOTION}
                >
                  {switchTo.label}
                  <Box as="span" className="arrow" display="inline-block" transition="transform 0.2s ease" aria-hidden="true">
                    &#8594;
                  </Box>
                </SwitchLink>
              </Box>
            </Grid>
          </MotionBox>

          {/* Punto penal: el partner */}
          <MotionBox variants={fade(PAINT.content + 0.2)} mt={{ base: 7, md: 8 }} display="flex" flexDirection="column" alignItems="center" gap={3}>
            <Box boxSize="6px" borderRadius="full" bg={t.chalk} aria-hidden="true" />
            <H2 color={t.muted}>Partner</H2>
            <PartnerLink onLight={!isDark} h="22px" transition="opacity 0.2s ease" _hover={{ opacity: 0.8 }} _focusVisible={focusRing(t.accent)} sx={NO_MOTION} />
          </MotionBox>

          {/* Área chica: las redes */}
          <Box position="relative" mx="auto" mt={{ base: 7, md: 8 }} w={{ base: "84%", md: "360px" }} pt={4} pb={5} textAlign="center">
            <Chalk v={draw(PAINT.small + 0.3)} color={t.chalk} origin="50% 50%" top={0} left={0} right={0} h="2px" />
            <Chalk v={draw(PAINT.small, "y")} color={t.chalk} origin="50% 100%" top={0} bottom={0} left={0} w="2px" />
            <Chalk v={draw(PAINT.small, "y")} color={t.chalk} origin="50% 100%" top={0} bottom={0} right={0} w="2px" />
            <MotionBox variants={fade(PAINT.content + 0.3)}>
              <H2 color={t.muted} mb={2}>
                Social
              </H2>
              <Flex as="ul" listStyleType="none" justify="center" gap={2}>
                {SOCIALS.map((s) => (
                  <Box as="li" key={s.red}>
                    <SocialLink
                      red={s.red}
                      href={s.href}
                      aria-label={s.label}
                      display="grid"
                      placeItems="center"
                      boxSize="44px"
                      borderRadius="full"
                      transition="color 0.2s ease, transform 0.2s ease"
                      _hover={{ color: t.accent, transform: "translateY(-2px)" }}
                      _active={{ transform: "scale(0.96)" }}
                      _focusVisible={{ ...focusRing(t.accent), borderRadius: "full" }}
                      sx={NO_MOTION}
                    >
                      <SocialIcon red={s.red} size={20} />
                    </SocialLink>
                  </Box>
                ))}
              </Flex>
            </MotionBox>
          </Box>
        </Box>
      </Box>

      {/* Línea de fondo, de punta a punta, con los arcos de córner */}
      <Box position="relative" h="2px">
        <Chalk v={draw(PAINT.goal)} color={t.chalk} origin="50% 50%" inset={0} />
        {[
          { side: "left", d: "M0 0 A 24 24 0 0 1 24 24" },
          { side: "right", d: "M24 0 A 24 24 0 0 0 0 24" },
        ].map(({ side, d }) => (
          <Box
            key={side}
            as="svg"
            viewBox="0 0 24 24"
            position="absolute"
            bottom="1px"
            {...{ [side]: 0 }}
            w="24px"
            h="24px"
            overflow="visible"
            color={t.chalk}
            aria-hidden="true"
          >
            <MotionPath d={d} fill="none" stroke="currentColor" strokeWidth="2" variants={stroke(PAINT.corners)} />
          </Box>
        ))}
      </Box>

      {/* Detrás de la línea: el arco con su red y los derechos */}
      <Grid
        maxW="7xl"
        mx="auto"
        px={{ base: 5, md: 10 }}
        templateColumns={{ base: "1fr", lg: "1fr auto 1fr" }}
        alignItems="start"
        rowGap={5}
        pb={{ base: 8, md: 10 }}
      >
        <Text gridRow={{ base: 2, lg: 1 }} gridColumn={{ base: 1, lg: 1 }} pt={{ base: 0, lg: 5 }} fontFamily="space" fontSize="sm" color={t.muted} textAlign={{ base: "center", lg: "left" }}>
          &copy; {year} {name}. {RIGHTS}
        </Text>
        <MotionBox
          gridRow={1}
          gridColumn={{ base: 1, lg: 2 }}
          justifySelf="center"
          w={{ base: "120px", md: "150px" }}
          h={{ base: "40px", md: "48px" }}
          border="2px solid"
          borderTop="none"
          borderColor={t.chalk}
          aria-hidden="true"
          variants={fade(PAINT.small)}
          sx={{
            backgroundImage: `repeating-linear-gradient(45deg, currentColor 0 1px, transparent 1px 9px), repeating-linear-gradient(-45deg, currentColor 0 1px, transparent 1px 9px)`,
            color: isDark ? "whiteAlpha.300" : "blackAlpha.300",
          }}
        />
      </Grid>
    </MotionBox>
  );
};

export default OptionC;
