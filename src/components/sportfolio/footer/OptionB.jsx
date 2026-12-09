import { Box, Flex, Heading, Image, Text, useColorModeValue } from "@chakra-ui/react";
import { useReducedMotion } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import { EASE, NO_MOTION, RIGHTS, SOCIALS, focusRing } from "./constants";
import { NavAnchor, PartnerLink, SocialIcon, SocialLink, SwitchLink } from "./shared";
import { useFooter } from "./useFooter";

/*
 * B · Colofón
 *
 * Después del contrato, la última página del libro: un colofón. Una columna
 * angosta y centrada, todo en voz baja: el logo, el índice de la página en una
 * sola línea tipográfica con su número volado, las redes como texto, el
 * partner, los derechos y un remate. Sin cajas ni imágenes grandes, para que
 * el contrato siga siendo lo último que se recuerda.
 *
 * Sin fondo propio: sigue el de la página, no abre una banda nueva.
 * Los links se subrayan desde el centro al pasar el mouse o llegar con el
 * teclado. Las filas entran una tras otra al aparecer el footer; con
 * prefers-reduced-motion ya están puestas.
 */

const COLOPHON = "Compuesto en Syne y Space Grotesk. Hecho a mano en React.";

const useTokens = () => ({
  fg: useColorModeValue("background", "beige"),
  muted: useColorModeValue("blackAlpha.700", "whiteAlpha.700"),
  accent: useColorModeValue("green", "yellow"),
  line: useColorModeValue("blackAlpha.300", "whiteAlpha.300"),
});

/* Subrayado que crece desde el centro (background-size, no mueve el layout). */
const underline = (color) => ({
  backgroundImage: `linear-gradient(var(--chakra-colors-${color}), var(--chakra-colors-${color}))`,
  backgroundRepeat: "no-repeat",
  backgroundPosition: "50% 100%",
  backgroundSize: "0% 1px",
  transition: "background-size 0.25s ease, color 0.2s ease",
  "&:hover, &:focus-visible": { backgroundSize: "100% 1px", color },
  ...NO_MOTION,
});

const Row = ({ i, reduced, children, ...props }) => (
  <MotionBox
    initial={reduced ? false : { opacity: 0, y: 12 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.6 }}
    transition={{ duration: 0.5, delay: i * 0.07, ease: EASE }}
    {...props}
  >
    {children}
  </MotionBox>
);

/* Punto medio entre ítems, en CSS (con texto alternativo vacío) para no sumar ítems a la lista. */
const dots = (color) => ({
  "& > li": { display: "flex", alignItems: "center" },
  "& > li + li::before": {
    content: '"·" / ""',
    color,
    px: 1.5,
    display: { base: "none", md: "inline" },
  },
});

const OptionB = () => {
  const reduced = useReducedMotion();
  const t = useTokens();
  const { links, switchTo, year, name, logo, isDark } = useFooter();

  return (
    <Box as="footer" color={t.fg} mt={0} px={{ base: 6, md: 12 }} pt={{ base: 12, md: 16 }} pb={{ base: 12, md: 16 }}>
      <Box maxW="4xl" mx="auto" textAlign="center">
        {/* Filete de apertura */}
        <Row i={0} reduced={reduced}>
          <Flex align="center" justify="center" gap={4} aria-hidden="true">
            <Box h="1px" w={{ base: "56px", md: "96px" }} bg={t.line} />
            <Box boxSize="6px" transform="rotate(45deg)" bg={t.accent} />
            <Box h="1px" w={{ base: "56px", md: "96px" }} bg={t.line} />
          </Flex>
        </Row>

        <Row i={1} reduced={reduced} mt={10}>
          <Image src={logo} alt={name} boxSize={{ base: "72px", md: "84px" }} mx="auto" loading="lazy" decoding="async" />
        </Row>

        {/* Índice de la página */}
        <Row i={2} reduced={reduced} mt={10}>
          <Heading as="h2" fontFamily="space" fontSize="11px" fontWeight="700" letterSpacing="0.28em" textTransform="uppercase" color={t.muted} mb={4}>
            Links
          </Heading>
          <Box as="nav" aria-label="Secciones de Sportfolio">
            <Flex as="ul" listStyleType="none" wrap="wrap" justify="center" align="baseline" columnGap={{ base: 5, md: 0 }} fontSize={{ base: "md", md: "lg" }} sx={dots(t.muted)}>
              {links.map((link) => (
                  <Box as="li" key={link.id}>
                    <NavAnchor
                      id={link.id}
                      display="inline-flex"
                      alignItems="center"
                      minH="44px"
                      fontWeight="600"
                      _hover={{ textDecoration: "none" }}
                      _focusVisible={focusRing(t.accent)}
                      sx={underline(t.accent)}
                    >
                      {link.label}
                      <Box as="sup" fontFamily="space" fontSize="10px" fontWeight="700" color={t.muted} ml={0.5} top="-0.7em" aria-hidden="true">
                        {link.number}
                      </Box>
                    </NavAnchor>
                  </Box>
              ))}
            </Flex>
          </Box>
          <SwitchLink
            to={switchTo.to}
            display="inline-flex"
            alignItems="center"
            gap={2}
            minH="44px"
            mt={2}
            fontWeight="800"
            color={t.accent}
            _hover={{ textDecoration: "none" }}
            _focusVisible={focusRing(t.accent)}
            sx={underline(t.accent)}
          >
            {switchTo.label} &#8594;
          </SwitchLink>
        </Row>

        {/* Redes como texto */}
        <Row i={3} reduced={reduced} mt={8}>
          <Heading as="h2" fontFamily="space" fontSize="11px" fontWeight="700" letterSpacing="0.28em" textTransform="uppercase" color={t.muted} mb={2}>
            Social
          </Heading>
          <Flex as="ul" listStyleType="none" justify="center" align="center" wrap="wrap" columnGap={{ base: 4, md: 0 }} fontFamily="space" fontSize={{ base: "sm", md: "md" }} sx={dots(t.muted)}>
            {SOCIALS.map((s) => (
                <Box as="li" key={s.red}>
                  <SocialLink red={s.red} href={s.href} display="inline-flex" alignItems="center" gap={2} minH="44px" px={1} _focusVisible={focusRing(t.accent)} sx={underline(t.accent)}>
                    <SocialIcon red={s.red} size={15} />
                    {s.label}
                  </SocialLink>
                </Box>
            ))}
          </Flex>
        </Row>

        {/* Partner */}
        <Row i={4} reduced={reduced} mt={8}>
          <Heading as="h2" fontFamily="space" fontSize="11px" fontWeight="700" letterSpacing="0.28em" textTransform="uppercase" color={t.muted} mb={3}>
            Partner
          </Heading>
          <PartnerLink onLight={!isDark} h="22px" transition="opacity 0.2s ease" _hover={{ opacity: 0.8 }} _focusVisible={focusRing(t.accent)} sx={NO_MOTION} />
        </Row>

        {/* Colofón */}
        <Row i={5} reduced={reduced} mt={{ base: 12, md: 14 }} pt={8} borderTop="1px solid" borderColor={t.line}>
          <Text fontFamily="space" fontSize="sm" color={t.muted}>
            &copy; {year} {name}. {RIGHTS}
          </Text>
          <Text fontFamily="space" fontSize="xs" color={t.muted} mt={2} fontStyle="italic">
            {COLOPHON}
          </Text>
          <Box boxSize="6px" transform="rotate(45deg)" bg={t.accent} mx="auto" mt={8} aria-hidden="true" />
        </Row>
      </Box>
    </Box>
  );
};

export default OptionB;
