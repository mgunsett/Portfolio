import { Box, Flex, Grid, Heading, Image, Text, useColorModeValue } from "@chakra-ui/react";
import { useRef } from "react";
import { useReducedMotion, useScroll, useTransform } from "framer-motion";
import matiBust from "../../../assets/mati_avatar3.webp";
import { MotionBox } from "../../ui/Motion";
import { NO_MOTION, RIGHTS, SOCIALS, focusRing } from "./constants";
import { NavAnchor, PartnerLink, SocialIcon, SocialLink, SwitchLink } from "./shared";
import { useFooter } from "./useFooter";

/*
 * A · Túnel
 *
 * Terminado el partido, todos vuelven por el túnel. El footer se revela al
 * llegar al final de la página: el contenido sube desde atrás del contrato y,
 * a la derecha, en la boca del túnel (un arco con los escalones de la manga),
 * Matías va subiendo la escalera a medida que bajás. Cuando la página termina,
 * queda de cuerpo entero en el arco, cerrando el recorrido.
 *
 * El scroll se mide sobre el propio footer: 0 cuando asoma por abajo, 1 en el
 * final de la página. Con prefers-reduced-motion todo queda en su lugar.
 */

const useTokens = () => ({
  bg: useColorModeValue("claro", "surface"),
  fg: useColorModeValue("background", "beige"),
  muted: useColorModeValue("blackAlpha.700", "whiteAlpha.700"),
  accent: useColorModeValue("green", "yellow"),
  line: useColorModeValue("blackAlpha.200", "whiteAlpha.200"),
  archBg: useColorModeValue(
    "linear-gradient(180deg, #2D5A47 0%, #1f4033 55%, #0B0B0B 100%)",
    "linear-gradient(180deg, #2D5A47 0%, #18322a 50%, #0B0B0B 100%)",
  ),
});

const Eyebrow = ({ children, color }) => (
  <Heading as="h2" fontFamily="space" fontSize="11px" fontWeight="700" letterSpacing="0.24em" textTransform="uppercase" color={color} mb={4}>
    {children}
  </Heading>
);

/* Escalones de la manga, en perspectiva: más angostos y más juntos cuanto más arriba (más lejos). */
const STEPS = [0, 1, 2, 3, 4, 5];

const Tunnel = ({ progress, reduced }) => {
  const avatarY = useTransform(progress, [0.1, 0.95], ["62%", "0%"]);
  const avatarScale = useTransform(progress, [0.1, 0.95], [0.9, 1]);
  const archY = useTransform(progress, [0, 0.8], [60, 0]);
  const t = useTokens();

  return (
    <MotionBox
      position="relative"
      w={{ base: "240px", md: "300px", lg: "330px" }}
      h={{ base: "280px", md: "350px", lg: "390px" }}
      mx={{ base: "auto", lg: 0 }}
      borderTopRadius="999px"
      overflow="hidden"
      style={reduced ? undefined : { y: archY }}
      aria-hidden="true"
      sx={{ background: t.archBg }}
    >
      {/* Borde del arco: un trazo fino por dentro, como el marco de la puerta */}
      <Box position="absolute" inset="10px 10px 0" borderTopRadius="999px" border="1px solid" borderBottom="none" borderColor="whiteAlpha.300" />
      {/* Escalones */}
      <Box position="absolute" left={0} right={0} bottom={0} h="46%">
        {STEPS.map((i) => (
          <Box
            key={i}
            position="absolute"
            left={`${8 + i * 4}%`}
            right={`${8 + i * 4}%`}
            bottom={`${((1 - 0.72 ** i) / (1 - 0.72 ** 6)) * 100}%`}
            h="1px"
            bg="whiteAlpha.300"
          />
        ))}
      </Box>
      {/* Luz del fondo del túnel */}
      <Box position="absolute" left="50%" top="12%" w="70%" h="40%" transform="translateX(-50%)" borderRadius="full" bg="yellow" opacity={0.14} filter="blur(40px)" />
      <MotionBox
        position="absolute"
        left="50%"
        bottom={0}
        w="106%"
        ml="-53%"
        style={reduced ? undefined : { y: avatarY, scale: avatarScale, transformOrigin: "50% 100%" }}
      >
        <Image src={matiBust} alt="" loading="lazy" decoding="async" w="100%" h="auto" display="block" />
      </MotionBox>
    </MotionBox>
  );
};

const OptionA = () => {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const t = useTokens();
  const { links, switchTo, year, name, logo, isDark } = useFooter();

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const contentY = useTransform(scrollYProgress, [0, 0.75], [70, 0]);
  // Con función (no con rangos): así framer no lo pasa a una ScrollTimeline
  // acelerada, que en Chromium dejaba la opacidad trabada en el valor inicial.
  const contentOpacity = useTransform(scrollYProgress, (v) => 0.15 + 0.85 * Math.min(1, Math.max(0, v / 0.55)));

  const linkHover = { color: t.accent, textDecoration: "none" };

  return (
    <Box ref={ref} as="footer" bg={t.bg} color={t.fg} mt={0} position="relative" overflow="hidden" borderTop="1px solid" borderColor={t.line}>
      <Grid
        maxW="7xl"
        mx="auto"
        px={{ base: 6, md: 12, lg: 20 }}
        pt={{ base: 12, md: 16 }}
        templateColumns={{ base: "minmax(0, 1fr)", lg: "minmax(0, 1fr) auto" }}
        columnGap={{ lg: 20 }}
        rowGap={{ base: 12, lg: 0 }}
        alignItems="end"
      >
        <MotionBox pb={{ base: 0, lg: 12 }} style={reduced ? undefined : { y: contentY, opacity: contentOpacity }}>
          {/* Marca */}
          <Flex align="center" gap={4}>
            <Image src={logo} alt={name} boxSize={{ base: "56px", md: "64px" }} loading="lazy" decoding="async" />
            <Text fontFamily="heading" fontWeight="800" fontSize={{ base: "lg", md: "xl" }} lineHeight="1.15">
              {name}
            </Text>
          </Flex>

          {/* Links de la página */}
          <Box as="nav" aria-label="Secciones de Sportfolio" mt={{ base: 10, md: 12 }}>
            <Eyebrow color={t.muted}>Links</Eyebrow>
            <Grid as="ul" listStyleType="none" templateColumns={{ base: "repeat(2, minmax(0, 1fr))", md: "repeat(4, minmax(0, 1fr))" }} columnGap={6} borderTop="1px solid" borderColor={t.line}>
              {links.map((link) => (
                <Box as="li" key={link.id} borderBottom="1px solid" borderColor={t.line}>
                  <NavAnchor
                    id={link.id}
                    display="flex"
                    alignItems="baseline"
                    gap={3}
                    minH="48px"
                    py={3}
                    fontWeight="600"
                    transition="color 0.2s ease"
                    _hover={linkHover}
                    _focusVisible={focusRing(t.accent)}
                    sx={{ "&:hover .num": { color: t.accent }, ...NO_MOTION }}
                  >
                    <Box as="span" className="num" fontFamily="space" fontSize="xs" color={t.muted} transition="color 0.2s ease" aria-hidden="true">
                      {link.number}
                    </Box>
                    {link.label}
                  </NavAnchor>
                </Box>
              ))}
              <Box as="li" borderBottom="1px solid" borderColor={t.line}>
                <SwitchLink
                  to={switchTo.to}
                  display="flex"
                  alignItems="center"
                  gap={2}
                  minH="48px"
                  py={3}
                  fontWeight="800"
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
          </Box>

          {/* Redes y partner */}
          <Flex mt={{ base: 10, md: 12 }} gap={{ base: 10, md: 16 }} wrap="wrap" align="flex-start">
            <Box>
              <Eyebrow color={t.muted}>Social</Eyebrow>
              <Flex as="ul" listStyleType="none" gap={3}>
                {SOCIALS.map((s) => (
                  <Box as="li" key={s.red}>
                    <SocialLink
                      red={s.red}
                      href={s.href}
                      aria-label={s.label}
                      display="grid"
                      placeItems="center"
                      boxSize="48px"
                      borderRadius="full"
                      border="1px solid"
                      borderColor={t.line}
                      transition="color 0.2s ease, border-color 0.2s ease, transform 0.2s ease"
                      _hover={{ color: t.accent, borderColor: t.accent, transform: "translateY(-2px)" }}
                      _active={{ transform: "scale(0.96)" }}
                      _focusVisible={{ ...focusRing(t.accent), borderRadius: "full" }}
                      sx={NO_MOTION}
                    >
                      <SocialIcon red={s.red} size={20} />
                    </SocialLink>
                  </Box>
                ))}
              </Flex>
            </Box>
            <Box>
              <Eyebrow color={t.muted}>Partner</Eyebrow>
              <PartnerLink
                onLight={!isDark}
                minH="48px"
                transition="opacity 0.2s ease"
                _hover={{ opacity: 0.8 }}
                _focusVisible={focusRing(t.accent)}
                sx={NO_MOTION}
              />
            </Box>
          </Flex>

          <Text mt={{ base: 10, md: 14 }} pt={5} borderTop="1px solid" borderColor={t.line} fontFamily="space" fontSize="sm" color={t.muted}>
            &copy; {year} {name}. {RIGHTS}
          </Text>
        </MotionBox>

        <Tunnel progress={scrollYProgress} reduced={reduced} />
      </Grid>
    </Box>
  );
};

export default OptionA;
