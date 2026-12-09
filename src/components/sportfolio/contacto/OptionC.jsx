import { Box, Flex, Grid, Icon, Image, Text, chakra, useColorModeValue } from "@chakra-ui/react";
import { useState } from "react";
import { AnimatePresence, useReducedMotion } from "framer-motion";
import { MdArrowForward, MdMailOutline, MdWhatsapp } from "react-icons/md";
import { FaLinkedin } from "react-icons/fa";
import matiAvatar from "../../../assets/mati_avatar.webp";
import { MotionBox } from "../../ui/Motion";
import SectionHeader from "../../ui/SectionHeader";
import WhatsAppButton from "../../ui/WhatsAppButton";
import { BRAND } from "../../../config/brand";
import { useLpTokens } from "../landing-preview/useLpTokens";
import { Bubble } from "../servicio/shared";
import { FirstTalk } from "../planes/shared";
import { EASE, INVITE, LINKEDIN_DISPLAY, QUESTION, WA_MESSAGE, NO_MOTION } from "./constants";
import { ContactoShell, LinkedInLink, MailLink } from "./shared";

/*
 * C · Mano a mano
 *
 * El remate es uno contra uno: Matías de cuerpo entero, apoyado de costado
 * sobre un bloque verde enorme que es, entero, el botón de WhatsApp. El
 * número va en tipografía de cartel, partido en dos renglones, y abajo el
 * mensaje que llega cargado. Él pregunta desde el globo; cuando el puntero
 * (o el foco) llega al bloque, le contesta.
 * Mail y LinkedIn quedan al costado, en segundo plano.
 *
 * Geometría de mati_avatar.webp (537×1267, medida sobre el alfa): el codo
 * apoya en y ≈ 333 (26 %) entre x ≈ 455 y 535; el puño cuelga hasta y ≈ 412
 * y no pasa de x ≈ 450 (84 %). El bloque arranca en ese 84 % y su borde
 * superior queda en el 26 %: el codo descansa sobre él y los pies tocan el
 * piso a la altura de su base.
 */

const RATIO = 537 / 1267;
const ELBOW = 0.262;
const EDGE_X = 0.84;
/** Alto del avatar por breakpoint (px). */
const H = { base: 344, md: 480, lg: 560 };
const geo = (h) => ({ h, w: Math.round(h * RATIO), top: Math.round(h * ELBOW), left: Math.round(h * RATIO * EDGE_X) });
const G = { base: geo(H.base), md: geo(H.md), lg: geo(H.lg) };
const by = (fn) => ({ base: fn(G.base), md: fn(G.md), lg: fn(G.lg) });

const [NUM_A, ...NUM_REST] = BRAND.whatsapp.display.split(" ");
/* "+54 342" / "595-7222" */
const LINE_1 = `${NUM_A} ${NUM_REST[0]}`;
const LINE_2 = NUM_REST.slice(1).join(" ");

const PlainSpan = chakra("span");

const STAGE = {
  avatar: { hidden: { opacity: 0, x: -28 }, shown: { opacity: 1, x: 0, transition: { duration: 0.7, ease: EASE } } },
  slab: { hidden: { opacity: 0, y: 28 }, shown: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } },
  bubble: { hidden: { opacity: 0, scale: 0.85, y: 6 }, shown: { opacity: 1, scale: 1, y: 0, transition: { delay: 0.55, duration: 0.3, ease: EASE } } },
};

/** Lo que dice Matías: la pregunta de la original y, con el bloque activo, la respuesta. */
const Says = ({ answer }) => {
  const reduced = useReducedMotion();
  return (
    <Box aria-live="polite" aria-atomic="true">
      <AnimatePresence mode="wait" initial={false}>
        <MotionBox
          key={answer ? "a" : "q"}
          initial={reduced ? false : { opacity: 0, scale: 0.92, y: 4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, scale: 0.96, y: -3 }}
          transition={{ duration: 0.18, ease: EASE }}
          sx={{ transformOrigin: "0% 100%" }}
        >
          <Bubble tail="bottom">{answer ? "¡Dale! Escribime." : QUESTION}</Bubble>
        </MotionBox>
      </AnimatePresence>
    </Box>
  );
};

/** El bloque: todo el rectángulo es el link a WhatsApp. */
const Slab = ({ active, onActive }) => {
  const on = () => onActive(true);
  const off = () => onActive(false);
  return (
    <WhatsAppButton
      as={chakra.a}
      origen="contacto"
      aria-label={`Escribir por WhatsApp al ${BRAND.whatsapp.display}`}
      onMouseEnter={on}
      onMouseLeave={off}
      onFocus={on}
      onBlur={off}
      display="flex"
      flexDirection="column"
      h="100%"
      w="100%"
      p={{ base: 4, md: 7, lg: 9 }}
      borderRadius={{ base: "18px", md: "26px" }}
      bg="green"
      color="beige"
      position="relative"
      overflow="hidden"
      boxShadow={active ? "0 40px 80px -30px rgba(45,90,71,0.85)" : "0 30px 60px -30px rgba(0,0,0,0.6)"}
      transition="box-shadow 0.3s ease, filter 0.25s ease"
      filter={active ? "brightness(1.08)" : "none"}
      _hover={{ textDecoration: "none" }}
      _focusVisible={{ outline: "3px solid", outlineColor: "yellow", outlineOffset: "4px" }}
      sx={{ "&:active .cta-pill": { transform: "scale(0.97)" }, ...NO_MOTION }}
    >
      {/* Ícono gigante de fondo, recortado por la esquina */}
      <Icon
        as={MdWhatsapp}
        position="absolute"
        right={{ base: "-34px", md: "-60px" }}
        bottom={{ base: "-30px", md: "-70px" }}
        boxSize={{ base: "150px", md: "300px", lg: "340px" }}
        color="whiteAlpha.100"
        transform={active ? "rotate(-8deg) scale(1.04)" : "rotate(0deg)"}
        transition="transform 0.5s cubic-bezier(0.23, 1, 0.32, 1)"
        aria-hidden="true"
      />

      <Flex align="center" gap={2} position="relative">
        <Icon as={MdWhatsapp} boxSize={{ base: "16px", md: "20px" }} color="yellow" aria-hidden="true" />
        <Text fontFamily="space" fontSize={{ base: "10px", md: "xs" }} fontWeight="700" letterSpacing="0.22em" textTransform="uppercase" color="yellow">
          WhatsApp
        </Text>
      </Flex>

      <Text
        as="span"
        display="block"
        position="relative"
        mt={{ base: 3, md: 5 }}
        fontFamily="heading"
        fontWeight="800"
        fontSize={{ base: "21px", md: "44px", lg: "56px" }}
        whiteSpace="nowrap"
        flexShrink={0}
        lineHeight="0.95"
        letterSpacing="-0.02em"
        sx={{ fontVariantNumeric: "tabular-nums" }}
      >
        <Box as="span" display="block" opacity={0.6}>
          {LINE_1}
        </Box>
        <Box as="span" display="block">
          {LINE_2}
        </Box>
      </Text>

      <Text
        position="relative"
        mt={{ base: 3, md: 6 }}
        maxW="34ch"
        fontFamily="space"
        fontSize={{ base: "11px", md: "sm" }}
        lineHeight="1.5"
        color="whiteAlpha.800"
        flexShrink={0}
        noOfLines={{ base: 3, md: 2 }}
      >
        “{WA_MESSAGE}”
      </Text>

      <PlainSpan
        className="cta-pill"
        flexShrink={0}
        position="relative"
        mt="auto"
        display="inline-flex"
        alignItems="center"
        justifyContent="space-between"
        gap={3}
        w={{ base: "100%", md: "fit-content" }}
        minH={{ base: "44px", md: "56px" }}
        pl={{ base: 4, md: 6 }}
        pr={{ base: 2, md: 2 }}
        borderRadius="full"
        bg="yellow"
        color="background"
        fontFamily="space"
        fontSize={{ base: "xs", md: "md" }}
        fontWeight="700"
        letterSpacing="0.1em"
        textTransform="uppercase"
        transition="transform 0.16s ease-out"
      >
        Escribime
        <Flex
          as="span"
          align="center"
          justify="center"
          w={{ base: "32px", md: "42px" }}
          h={{ base: "32px", md: "42px" }}
          borderRadius="full"
          bg="background"
          color="yellow"
          transform={active ? "translateX(3px)" : "none"}
          transition="transform 0.25s cubic-bezier(0.23, 1, 0.32, 1)"
          aria-hidden="true"
        >
          <Icon as={MdArrowForward} boxSize={{ base: "16px", md: "20px" }} />
        </Flex>
      </PlainSpan>
    </WhatsAppButton>
  );
};

/** Vía secundaria (mail / LinkedIn). */
const AltRow = ({ as, icon, label, value }) => {
  const Comp = as;
  const t = useLpTokens();
  return (
    <Comp
      display="flex"
      alignItems="center"
      gap={3.5}
      minH="64px"
      py={3}
      borderTop="1px solid"
      borderColor={t.line}
      _hover={{ textDecoration: "none", "& .alt-value": { color: t.accent } }}
      _focusVisible={{ outline: "2px solid", outlineColor: t.accent, outlineOffset: "4px", borderRadius: "md" }}
    >
      <Flex w="40px" h="40px" flexShrink={0} align="center" justify="center" borderRadius="full" border="1px solid" borderColor={t.line} color={t.accent}>
        <Icon as={icon} boxSize="18px" aria-hidden="true" />
      </Flex>
      <Box minW={0}>
        <Text fontFamily="space" fontSize="10px" fontWeight="700" letterSpacing="0.2em" textTransform="uppercase" color={t.muted}>
          {label}
        </Text>
        <Text className="alt-value" fontFamily="space" fontWeight="600" fontSize={{ base: "sm", lg: "sm" }} wordBreak="break-all" transition="color 0.2s ease" sx={NO_MOTION}>
          {value}
        </Text>
      </Box>
    </Comp>
  );
};

/* ---------- Sección ---------- */

const OptionC = ({ number = "06" }) => {
  const t = useLpTokens();
  const reduced = useReducedMotion();
  const [active, setActive] = useState(false);
  const shadow = useColorModeValue("drop-shadow(0 14px 16px rgba(11,11,11,0.22))", "drop-shadow(0 16px 20px rgba(0,0,0,0.55))");
  const floor = useColorModeValue("rgba(11,11,11,0.18)", "rgba(0,0,0,0.6)");

  return (
    <ContactoShell>
      <Grid
        templateAreas={{ base: `"head" "stage" "alt"`, lg: `"stage head" "stage alt"` }}
        templateColumns={{ base: "minmax(0, 1fr)", lg: "minmax(0, 1fr) 280px" }}
        templateRows={{ lg: "1fr auto" }}
        columnGap={{ lg: 14 }}
        rowGap={{ base: 10, lg: 8 }}
      >
        <Box gridArea="head" alignSelf={{ lg: "start" }} pt={{ lg: 4 }}>
          <SectionHeader number={number} title="Contacto" />
          <Text mt={4} fontFamily="space" fontSize={{ base: "md", md: "lg" }} lineHeight="1.6" opacity={0.85}>
            {INVITE}
          </Text>
          <FirstTalk mt={6} color={t.accent} />
        </Box>

        {/* Escenario: Matías apoyado sobre el bloque */}
        <MotionBox
          gridArea="stage"
          position="relative"
          h={by((g) => `${g.h}px`)}
          initial={reduced ? false : "hidden"}
          whileInView="shown"
          viewport={{ once: true, amount: 0.35 }}
        >
          {/* Sombra en el piso */}
          <Box
            position="absolute"
            left={by((g) => `${Math.round(g.w * 0.05)}px`)}
            bottom="-8px"
            w={by((g) => `${Math.round(g.w * 0.8)}px`)}
            h="16px"
            borderRadius="50%"
            bg={floor}
            filter="blur(6px)"
            aria-hidden="true"
          />

          <MotionBox
            position="absolute"
            left={by((g) => `${g.left}px`)}
            right={0}
            top={by((g) => `${g.top}px`)}
            bottom={0}
            variants={STAGE.slab}
          >
            <Slab active={active} onActive={setActive} />
          </MotionBox>

          <MotionBox
            position="absolute"
            left={0}
            top={0}
            w={by((g) => `${g.w}px`)}
            zIndex={2}
            pointerEvents="none"
            variants={STAGE.avatar}
          >
            <Image
              src={matiAvatar}
              alt="Matías Gunsett, apoyado sobre el botón de WhatsApp"
              display="block"
              w="100%"
              h="auto"
              maxW="none"
              filter={shadow}
              draggable={false}
              loading="lazy"
              decoding="async"
            />
          </MotionBox>

          <MotionBox
            position="absolute"
            left={by((g) => `${g.w + 6}px`)}
            right={{ base: 0, md: "auto" }}
            bottom={by((g) => `calc(100% - ${g.top}px + 16px)`)}
            maxW={{ base: "none", md: "300px" }}
            zIndex={3}
            variants={STAGE.bubble}
          >
            <Says answer={active} />
          </MotionBox>
        </MotionBox>

        <Box gridArea="alt" alignSelf="end">
          <Text fontFamily="space" fontSize="10px" fontWeight="700" letterSpacing="0.2em" textTransform="uppercase" color={t.dim} mb={2}>
            O también
          </Text>
          <AltRow as={MailLink} icon={MdMailOutline} label="Email" value={BRAND.email} />
          <AltRow as={LinkedInLink} icon={FaLinkedin} label="LinkedIn" value={LINKEDIN_DISPLAY} />
        </Box>
      </Grid>
    </ContactoShell>
  );
};

export default OptionC;
