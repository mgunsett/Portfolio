import { Box, Flex, Grid, Heading, Icon, Text, chakra, useColorModeValue } from "@chakra-ui/react";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FaInstagram, FaLinkedin, FaWhatsapp } from "react-icons/fa";
import { MdArrowOutward, MdWhatsapp } from "react-icons/md";
import { MotionBox } from "../../ui/Motion";
import WhatsAppButton from "../../ui/WhatsAppButton";
import { BRAND } from "../../../config/brand";
import { FIRST_TALK } from "../planes/plans";
import { EASE, INSTAGRAM_DISPLAY, INVITE, LINKEDIN_DISPLAY, QUESTION, NO_MOTION } from "./constants";
import { ContactoShell, InstagramLink, LinkedInLink } from "./shared";


const INK = "background";
const INK_MUTED = "blackAlpha.700";
const PlainSpan = chakra("span");
const MotionPath = motion.path;

/* Ícono y color oficial de cada vía de contacto. */
const CHANNEL = {
  whatsapp: { icon: FaWhatsapp, color: "#25D366" },
  instagram: { icon: FaInstagram, color: "#E4405F" },
  linkedin: { icon: FaLinkedin, color: "#0A66C2" },
};

/* Firma de Matías: un trazo continuo + el corte de la t y el subrayado. */
const SIGN_MATIAS = [
  "M6 60 C 12 30, 20 16, 24 38 C 27 54, 30 58, 33 40 C 37 20, 44 22, 43 44 C 42 58, 47 62, 53 50 C 57 42, 63 40, 65 50 C 66 58, 71 58, 75 46 L 80 28",
  "M70 40 L 90 37",
  "M86 52 C 88 44, 93 44, 92 53 C 92 59, 98 58, 102 48 C 106 40, 113 42, 110 51 C 108 58, 100 60, 104 52 C 110 44, 118 47, 121 55 C 125 64, 148 40, 160 45 C 171 51, 142 74, 121 71 C 104 68, 160 56, 232 50",
];
/* Firma del visitante: un garabato rápido sobre su renglón. */
const SIGN_VISITOR = "M8 58 C 24 18, 38 70, 56 40 C 70 18, 80 64, 98 44 C 112 28, 120 62, 140 50 C 160 38, 168 58, 186 48 C 204 40, 214 46, 232 42";

const usePaper = () => ({
  bg: useColorModeValue("white", "beige"),
  under: useColorModeValue("claro", "#d9d2c3"),
  shadow: useColorModeValue("0 30px 60px -30px rgba(11,11,11,0.35), 0 0 0 1px rgba(11,11,11,0.06)", "0 40px 80px -30px rgba(0,0,0,0.9)"),
});

/* ---------- Piezas ---------- */

const Signature = ({ paths, draw, delay = 0, color = "green", width = 2.2, ...props }) => {
  const reduced = useReducedMotion();
  return (
    <Box as="svg" viewBox="0 0 240 80" w="100%" h="auto" overflow="visible" aria-hidden="true" {...props}>
      {paths.map((d, i) => (
        <MotionPath
          key={d}
          d={d}
          fill="none"
          stroke="currentColor"
          strokeWidth={width}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ color: `var(--chakra-colors-${color})` }}
          initial={reduced ? false : { pathLength: 0, opacity: 0 }}
          animate={draw || reduced ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
          transition={{
            pathLength: { duration: draw ? 0.9 - i * 0.2 : 0.25, delay: draw ? delay + i * 0.55 : 0, ease: "easeInOut" },
            opacity: { duration: 0.01, delay: draw ? delay + i * 0.55 : 0.25 },
          }}
        />
      ))}
    </Box>
  );
};

/** Sello de tinta: texto en círculo con el "Primera charla sin costo" de Planes. */
const Stamp = ({ show, delay = 0, ...props }) => {
  const reduced = useReducedMotion();
  const ring = `${FIRST_TALK} · ${BRAND.service} · `.toUpperCase();
  return (
    <MotionBox
      position="absolute"
      w={{ base: "104px", md: "132px" }}
      h={{ base: "104px", md: "132px" }}
      color="green"
      pointerEvents="none"
      aria-hidden="true"
      initial={reduced ? false : { opacity: 0, scale: 1.6, rotate: -2 }}
      animate={show || reduced ? { opacity: 0.88, scale: 1, rotate: -14 } : { opacity: 0, scale: 1.6, rotate: -2 }}
      transition={{ duration: 0.35, delay: show ? delay : 0, ease: [0.5, 0, 0.75, 0] }}
      style={reduced ? { rotate: -14 } : undefined}
      {...props}
    >
      <Box as="svg" viewBox="0 0 120 120" w="100%" h="100%">
        <defs>
          <path id="stamp-ring" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
        </defs>
        <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeWidth="3" />
        <circle cx="60" cy="60" r="33" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <text fill="currentColor" fontFamily="Space Grotesk, sans-serif" fontWeight="700" fontSize="9.6" letterSpacing="1.4">
          <textPath href="#stamp-ring">{ring}</textPath>
        </text>
        <text x="60" y="58" textAnchor="middle" fill="currentColor" fontFamily="Syne, sans-serif" fontWeight="800" fontSize="15">
          OK
        </text>
        <text x="60" y="73" textAnchor="middle" fill="currentColor" fontFamily="Space Grotesk, sans-serif" fontWeight="700" fontSize="7" letterSpacing="1.5">
          {BRAND.person.split(" ")[0].toUpperCase()}
        </text>
      </Box>
    </MotionBox>
  );
};

/** Una cláusula: ordinal, canal y dato con puntos guía. Toda la fila es el link. */
const Clause = ({ comp, channel, ordinal, label, value, ...props }) => {
  const Comp = comp;
  return (
  <Box as="li" listStyleType="none">
    <Comp
      display="grid"
      gridTemplateColumns={{ base: "1.75rem 1fr auto", md: "1.75rem auto 1fr auto auto" }}
      alignItems="baseline"
      columnGap={3}
      rowGap={1}
      py={{ base: 3.5, md: 4, lg: "clamp(8px, 1.5vh, 16px)" }}
      minH="44px"
      borderBottom="1px solid"
      borderColor="blackAlpha.200"
      color={INK}
      transition="color 0.2s ease"
      _hover={{ textDecoration: "none", color: "green", "& .arrow": { transform: "translate(2px,-2px)" } }}
      _focusVisible={{ outline: "2px solid", outlineColor: "green", outlineOffset: "4px", borderRadius: "4px" }}
      sx={NO_MOTION}
      {...props}
    >
      <Text fontFamily="space" fontSize="11px" fontWeight="700" letterSpacing="0.2em" textTransform="uppercase" color={INK_MUTED}>
        {ordinal}
      </Text>
      <Text fontWeight="800" textTransform="uppercase" fontSize={{ base: "md", md: "lg" }} whiteSpace="nowrap">
        <Icon as={channel.icon} color={channel.color} boxSize="1.3em" mr={3} verticalAlign="-0.25em" aria-hidden="true" />
        {label}
      </Text>
      <Box display={{ base: "none", md: "block" }} borderBottom="2px dotted" borderColor="blackAlpha.300" transform="translateY(-4px)" aria-hidden="true" />
      <Text gridColumn={{ base: "1 / 3", md: "auto" }} fontFamily="space" fontWeight="600" fontSize={{ base: "sm", md: "md" }} wordBreak="break-all">
        {value}
      </Text>
      <Icon className="arrow" as={MdArrowOutward} boxSize="18px" gridRow={{ base: "2", md: "auto" }} gridColumn={{ base: "3", md: "auto" }} transition="transform 0.2s ease" aria-hidden="true" />
    </Comp>
  </Box>
  );
};

/* ---------- Sección ---------- */

const OptionB = ({ number = "06" }) => {
  const paper = usePaper();
  const reduced = useReducedMotion();
  const [signed, setSigned] = useState(false);
  const [intent, setIntent] = useState(false);
  const on = () => setIntent(true);
  const off = () => setIntent(false);

  return (
    <ContactoShell maxW="5xl" py={{ base: 14, md: 24, lg: "clamp(24px, 5vh, 96px)" }} mt={{ base: 4, md: 12, lg: 20 }} mb={{ base: 10, md: 16, lg: 20}}>
      <Box position="relative">
        {/* Hoja de abajo, para que se lea como un juego de copias */}
        <Box
          position="absolute"
          inset={0}
          bg={paper.under}
          borderRadius="6px"
          transform={{ base: "rotate(1.2deg) translateY(8px)", md: "rotate(1.6deg) translate(10px, 10px)" }}
          aria-hidden="true"
        />

        <MotionBox
          position="relative"
          bg={paper.bg}
          color={INK}
          borderRadius="6px"
          boxShadow={paper.shadow}
          px={{ base: 5, md: 12, lg: 16 }}
          py={{ base: 8, md: 12, lg: "clamp(20px, 3.5vh, 56px)" }}
          initial={reduced ? false : { opacity: 0, y: 40, rotate: 0 }}
          whileInView={{ opacity: 1, y: 0, rotate: -0.6 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.7, ease: EASE }}
          onAnimationComplete={() => setSigned(true)}
        >
          {/* Membrete */}
          <Flex justify="space-between" align="center" gap={4} pb={4} borderBottom="3px double" borderColor="blackAlpha.400">
            <Text fontFamily="space" fontSize={{ base: "10px", md: "11px" }} fontWeight="700" letterSpacing="0.22em" textTransform="uppercase">
              {BRAND.service} <Box as="span" color={INK_MUTED}>· {BRAND.person}</Box>
            </Text>
            <Flex align="center" gap={2} flexShrink={0}>
              <Box w={2.5} h={2.5} borderRadius="full" bg="green" aria-hidden="true" />
              <Text fontFamily="space" fontSize={{ base: "10px", md: "11px" }} fontWeight="700" letterSpacing="0.22em" color="green">
                N.º {number}
              </Text>
            </Flex>
          </Flex>

          {/* Encabezado */}
          <Grid templateColumns={{ base: "minmax(0, 1fr)", md: "auto minmax(0, 1fr)" }} gap={{ base: 4, md: 10, lg: 14 }} mt={{ base: 7, md: 10, lg: "clamp(14px, 2.6vh, 40px)" }} alignItems="end">
            <Box>
              <Text fontFamily="space" fontSize="11px" fontWeight="700" letterSpacing="0.22em" textTransform="uppercase" color="green" mb={2}>
                Contrato de fichaje
              </Text>
              <Heading as="h2" fontFamily="heading" fontWeight="800" textTransform="uppercase" fontSize={{ base: "30px", sm: "4xl", md: "5xl", lg: "6xl" }} lineHeight="0.95" whiteSpace="nowrap" letterSpacing="-0.01em">
                Contacto
              </Heading>
            </Box>
            <Box fontFamily="space" fontSize={{ base: "md", md: "lg" }} lineHeight="1.55">
              <Text fontWeight="700">{QUESTION}</Text>
              <Text color={INK_MUTED}>{INVITE}</Text>
            </Box>
          </Grid>

          {/* Cláusulas */}
          <Box as="ol" mt={{ base: 7, md: 10, lg: "clamp(14px, 2.6vh, 40px)" }} pl={0} borderTop="1px solid" borderColor="blackAlpha.200" aria-label="Vías de contacto">
            <Clause comp={WhatsAppButton} as={chakra.a} origen="contacto" channel={CHANNEL.whatsapp} ordinal="1.ª" label="WhatsApp" value={BRAND.whatsapp.display} />
            <Clause comp={InstagramLink} channel={CHANNEL.instagram} ordinal="2.ª" label="Instagram" value={INSTAGRAM_DISPLAY} />
            <Clause comp={LinkedInLink} channel={CHANNEL.linkedin} ordinal="3.ª" label="LinkedIn" value={LINKEDIN_DISPLAY} />
          </Box>

          {/* Firmas */}
          <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={{ base: 10, md: 14 }} mt={{ base: 10, md: 14, lg: "clamp(16px, 3vh, 56px)" }} position="relative">
            <Box position="relative">
              <Box h={{ base: "64px", md: "80px", lg: "clamp(52px, 9vh, 80px)" }} display="flex" alignItems="flex-end" px={2}>
                <Signature paths={SIGN_MATIAS} draw={signed} delay={0.1} maxW="240px" />
              </Box>
              <Box borderTop="1.5px solid" borderColor={INK} mt={1} />
              <Text mt={2} fontWeight="700" fontSize="sm">
                {BRAND.person}
              </Text>
              <Text fontFamily="space" fontSize="xs" color={INK_MUTED}>
                {BRAND.service} · {BRAND.role}
              </Text>
              <Stamp show={signed} right={{ base: 0, md: "4%" }} top={{ base: "-28px", md: "-38px" }} delay={1.7} />
            </Box>

            {/* Lado del visitante: la línea + el botón son un solo link */}
            <WhatsAppButton
              as={chakra.a}
              origen="contacto"
              aria-label="Firmar: escribir por WhatsApp"
              display="block"
              color={INK}
              onMouseEnter={on}
              onMouseLeave={off}
              onFocus={on}
              onBlur={off}
              _hover={{ textDecoration: "none" }}
              _focusVisible={{ outline: "none" }}
              sx={{ "&:focus-visible .sign-cta": { outline: "3px solid", outlineColor: "green", outlineOffset: "3px" }, "&:active .sign-cta": { transform: "scale(0.97)" }, ...NO_MOTION }}
            >
              <Box position="relative" h={{ base: "64px", md: "80px", lg: "clamp(52px, 9vh, 80px)" }} display="flex" alignItems="flex-end" px={2}>
                <Text
                  position="absolute"
                  left={2}
                  bottom={2}
                  fontFamily="space"
                  fontSize="xs"
                  letterSpacing="0.2em"
                  textTransform="uppercase"
                  color="blackAlpha.600"
                  opacity={intent ? 0 : 1}
                  transition="opacity 0.2s ease"
                  sx={NO_MOTION}
                >
                  ✕ Tu firma
                </Text>
                <Signature paths={[SIGN_VISITOR]} draw={intent && !reduced} color="background" width={2} maxW="240px" />
              </Box>
              <Box borderTop="1.5px dashed" borderColor={INK} mt={1} />
              <Text mt={2} fontFamily="space" fontSize="xs" color={INK_MUTED}>
                Jugador · representante · club
              </Text>
              <PlainSpan
                className="sign-cta"
                mt={{ base: 5, lg: "clamp(10px, 2vh, 20px)" }}
                display="flex"
                alignItems="center"
                justifyContent="center"
                gap={2.5}
                w="100%"
                minH="56px"
                px={5}
                borderRadius="10px"
                bg="green"
                color="beige"
                fontFamily="space"
                fontSize={{ base: "sm", md: "md" }}
                fontWeight="700"
                letterSpacing="0.12em"
                textTransform="uppercase"
                boxShadow={intent ? "0 14px 30px -12px rgba(45,90,71,0.9)" : "0 6px 16px -10px rgba(45,90,71,0.8)"}
                filter={intent ? "brightness(1.15)" : "none"}
                transition="filter 0.2s ease, box-shadow 0.25s ease, transform 0.16s ease-out"
              >
                <Icon as={MdWhatsapp} boxSize="22px" aria-hidden="true" />
                Firmar por WhatsApp
              </PlainSpan>
            </WhatsAppButton>
          </Grid>
        </MotionBox>
      </Box>
    </ContactoShell>
  );
};

export default OptionB;
