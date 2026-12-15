import { useRef, useState } from "react";
import {
  Box, Flex, Grid, Text, VisuallyHidden, chakra, useBreakpointValue, useColorModeValue, useMediaQuery,
} from "@chakra-ui/react";
import { AnimatePresence, MotionConfig, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { FiArrowUpRight, FiCheck, FiCopy } from "react-icons/fi";
import { FaGithub, FaInstagram, FaLinkedinIn, FaThreads, FaWhatsapp } from "react-icons/fa6";
import { MotionBox } from "../../ui/Motion";
import WhatsAppButton from "../../ui/WhatsAppButton";
import { BRAND, mailtoLink } from "../../../config/brand";
import { trackEmail, trackSocial } from "../../../lib/analytics";
import ContactoHeader from "./ContactoHeader";
import {
  EASE, EMAIL_PARTS, FIRST_TALK, LEAD, MAIL_BODY, MAIL_SUBJECT, SOCIALS, WHATSAPP_MESSAGE,
} from "./contactoContent";
import { useCopy } from "./useCopy";

/**
 * Opción B · "Cierre".
 *
 * Cierre editorial, en el mismo idioma que el índice de Proyectos B: nada de
 * tarjetas, la tipografía hace el trabajo. El mail ocupa todo el ancho en Syne
 * gigante y es un botón: un click lo copia (la fila se llena de verde de abajo
 * hacia arriba y una píldora amarilla que sigue al cursor confirma
 * "¡Copiado!"). Debajo, las demás vías como filas de índice: WhatsApp con el
 * mensaje ya cargado y las redes, con el mismo relleno verde al hover.
 *
 * - Teclado: el foco hace lo mismo que el hover; la píldora se ancla a la derecha.
 * - Touch: la píldora queda fija ("Tocá para copiar").
 * - prefers-reduced-motion: sin seguimiento ni desplazamientos.
 */

const FILL = "transform 0.5s cubic-bezier(0.22,1,0.36,1)";

/** Relleno verde que sube desde abajo (como las filas de Proyectos B). */
const Fill = ({ on }) => (
  <Box
    position="absolute"
    inset={0}
    bg="green"
    transformOrigin="50% 100%"
    transform={on ? "scaleY(1)" : "scaleY(0)"}
    transition={FILL}
    aria-hidden="true"
  />
);

/* ---------- El mail gigante ---------- */

const BigMail = ({ canHover, reduce, colors }) => {
  const { copy, copied, failed } = useCopy(BRAND.email);
  const ref = useRef(null);
  const [on, setOn] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 320, damping: 30, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 320, damping: 30, mass: 0.4 });

  const place = (px, py, jump) => {
    if (jump || reduce) {
      x.jump(px);
      y.jump(py);
      sx.jump(px);
      sy.jump(py);
    } else {
      x.set(px);
      y.set(py);
    }
  };

  const onMove = (e) => {
    if (!canHover) return;
    const r = ref.current.getBoundingClientRect();
    place(e.clientX - r.left + 18, e.clientY - r.top + 18, !on);
  };

  const onFocus = () => {
    setOn(true);
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    place(r.width - 190, r.height - 64, true);
  };

  const label = copied ? "¡Copiado!" : failed ? "No se pudo copiar" : canHover ? "Click para copiar" : "Tocá para copiar";

  return (
    <Box>
      <Flex justify="space-between" align="baseline" gap={4} mb={3} px={{ base: 2, md: 0 }} fontFamily="mono" fontSize={{ base: "xs", md: "sm" }} color={colors.accent}>
        <Text as="span">01 · Mail</Text>
        <Text as="span" color={colors.muted} display={{ base: "none", sm: "inline" }}>la vía más directa</Text>
      </Flex>
      <chakra.button
        ref={ref}
        type="button"
        onClick={async () => {
          if (await copy()) trackEmail("contacto");
        }}
        onPointerEnter={() => canHover && setOn(true)}
        onPointerLeave={() => setOn(false)}
        onPointerMove={onMove}
        onFocus={onFocus}
        onBlur={() => setOn(false)}
        position="relative"
        display="block"
        w="100%"
        textAlign="left"
        overflow="hidden"
        cursor="pointer"
        borderTop="1px solid"
        borderBottom="1px solid"
        borderColor={colors.line}
        py={{ base: 6, md: 8, lg: 10 }}
        px={{ base: 2, md: 4, lg: 6 }}
        color={on || copied ? "beige" : "inherit"}
        transition="color 0.3s ease"
        _focusVisible={{ outline: "2px solid", outlineColor: colors.ring, outlineOffset: "-2px" }}
        aria-describedby="contacto-b-mail-hint"
      >
        <Fill on={on || copied} />
        <Text
          as="span"
          position="relative"
          display="block"
          fontFamily="heading"
          fontWeight="700"
          letterSpacing="-0.035em"
          lineHeight="0.95"
          fontSize={{ base: "clamp(2rem, 10.2vw, 3.4rem)", md: "clamp(2.4rem, 5.4vw, 5.2rem)" }}
          whiteSpace={{ base: "normal", md: "nowrap" }}
          transform={on && !reduce ? "translateX(12px)" : "none"}
          transition={FILL}
        >
          <Box as="span" display={{ base: "block", md: "inline" }}>{EMAIL_PARTS[0]}</Box>
          <Box as="span" display={{ base: "block", md: "inline" }} color={on || copied ? "yellow" : colors.accent} transition="color 0.3s ease">
            {EMAIL_PARTS[1]}
          </Box>
        </Text>

        {/* Píldora: sigue al cursor con mouse; fija en touch */}
        {canHover ? (
          <MotionBox
            aria-hidden="true"
            position="absolute"
            top={0}
            left={0}
            zIndex={2}
            pointerEvents="none"
            style={{ x: sx, y: sy }}
          >
            <MotionBox
              initial={false}
              animate={on || copied ? { opacity: 1, scale: 1 } : { opacity: 0, scale: reduce ? 1 : 0.7 }}
              transition={{ duration: 0.25, ease: EASE }}
            >
              <Pill copied={copied}>{label}</Pill>
            </MotionBox>
          </MotionBox>
        ) : (
          <Box position="relative" mt={4} aria-hidden="true">
            <Pill copied={copied}>{label}</Pill>
          </Box>
        )}
      </chakra.button>
      <VisuallyHidden id="contacto-b-mail-hint">Copia el mail al portapapeles</VisuallyHidden>
      <VisuallyHidden aria-live="polite">{copied ? "Mail copiado al portapapeles" : failed ? "No se pudo copiar el mail" : ""}</VisuallyHidden>

      <Flex mt={3} px={{ base: 2, md: 0 }} justify="space-between" align="center" wrap="wrap" columnGap={4}>
        <chakra.a
          href={mailtoLink(MAIL_SUBJECT, MAIL_BODY)}
          onClick={() => trackEmail("contacto")}
          display="inline-flex"
          alignItems="center"
          gap={1.5}
          minH="44px"
          fontFamily="space"
          fontSize={{ base: "sm", md: "md" }}
          fontWeight="600"
          color={colors.accent}
          textDecoration="underline"
          textUnderlineOffset="4px"
          _hover={{ textDecorationThickness: "2px" }}
          _focusVisible={{ outline: "2px solid", outlineColor: colors.ring, outlineOffset: "3px", borderRadius: "sm" }}
        >
          O abrilo en tu app de mail
          <FiArrowUpRight aria-hidden="true" />
        </chakra.a>
        <Text fontFamily="mono" fontSize="xs" color={colors.muted}>{FIRST_TALK.toLowerCase()}</Text>
      </Flex>
    </Box>
  );
};

const Pill = ({ copied, children }) => (
  <Flex
    as="span"
    display="inline-flex"
    align="center"
    gap={2}
    px={4}
    py={2}
    borderRadius="full"
    bg="yellow"
    color="background"
    fontFamily="mono"
    fontSize="xs"
    fontWeight="700"
    whiteSpace="nowrap"
    boxShadow="0 12px 30px -10px rgba(0,0,0,0.5)"
  >
    <AnimatePresence mode="wait" initial={false}>
      <MotionBox
        key={copied ? "ok" : "copy"}
        as="span"
        display="inline-flex"
        initial={{ opacity: 0, rotate: -45 }}
        animate={{ opacity: 1, rotate: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        {copied ? <FiCheck /> : <FiCopy />}
      </MotionBox>
    </AnimatePresence>
    {children}
  </Flex>
);

/* ---------- Índice de vías ---------- */

const ICONS = {
  whatsapp: FaWhatsapp,
  linkedin: FaLinkedinIn,
  github: FaGithub,
  instagram: FaInstagram,
  threads: FaThreads,
};

const CHANNELS = [
  { id: "whatsapp", label: "WhatsApp", handle: BRAND.whatsapp.display, note: "mensaje listo" },
  ...SOCIALS.map((s) => ({ id: s.red, label: s.label, handle: s.handle, href: s.href, note: null })),
];

const ChannelRow = ({ ch, active, setActive, canHover, reduce, colors }) => {
  const on = active === ch.id;
  const dim = active !== null && !on && canHover;
  const isWa = ch.id === "whatsapp";
  const Icon = ICONS[ch.id];

  const common = {
    position: "relative",
    display: "block",
    w: "100%",
    overflow: "hidden",
    textDecoration: "none",
    color: on ? "beige" : "inherit",
    opacity: dim ? 0.38 : 1,
    transition: "opacity 0.35s ease, color 0.3s ease",
    onPointerEnter: () => canHover && setActive(ch.id),
    onFocus: () => setActive(ch.id),
    onBlur: () => setActive(null),
    _hover: { textDecoration: "none" },
    _focusVisible: { outline: "2px solid", outlineColor: colors.ring, outlineOffset: "-2px" },
  };

  const content = (
    <>
      <Fill on={on} />
      <Grid
        position="relative"
        templateColumns={{ base: "1fr auto", md: "56px 1fr auto 48px" }}
        templateAreas={{ base: `"meta arrow" "name arrow"`, md: `"idx name handle arrow"` }}
        alignItems="center"
        columnGap={{ base: 4, md: 6 }}
        rowGap={1}
        py={{ base: 4, md: 5, lg: 6 }}
        px={{ base: 2, md: 4, lg: 6 }}
      >
        <Flex gridArea="meta" display={{ base: "flex", md: "none" }} align="center" gap={2} fontFamily="mono" fontSize="11px" color={on ? "yellow" : colors.accent}>
          <Box as="span" display="inline-flex" fontSize="sm" aria-hidden="true">{Icon && <Icon />}</Box>
          <Text as="span" noOfLines={1}>· {ch.handle}</Text>
        </Flex>
        <Flex gridArea="idx" display={{ base: "none", md: "flex" }} align="center" fontSize={{ md: "2xl", lg: "3xl" }} color={on ? "yellow" : colors.accent} transition="color 0.3s ease" aria-hidden="true">
          {Icon && <Icon />}
        </Flex>
        <Text
          as="span"
          gridArea="name"
          fontFamily="heading"
          fontWeight="700"
          textTransform="uppercase"
          letterSpacing="-0.02em"
          lineHeight="0.95"
          fontSize={{ base: "clamp(1.6rem, 8vw, 2.4rem)", md: "4xl", lg: "clamp(2rem, 3.1vw, 3.5rem)" }}
          transform={on && !reduce ? "translateX(16px)" : "none"}
          transition={FILL}
        >
          {ch.label}
        </Text>
        <Flex gridArea="handle" display={{ base: "none", md: "flex" }} direction="column" align="flex-end" gap={1}>
          <Text fontFamily="mono" fontSize="sm" color={on ? "beige" : colors.muted}>{ch.handle}</Text>
          {ch.note && (
            <Text fontFamily="space" fontSize="xs" letterSpacing="0.16em" textTransform="uppercase" color={on ? "yellow" : colors.accent}>
              {ch.note}
            </Text>
          )}
        </Flex>
        <Flex
          gridArea="arrow"
          justifySelf="end"
          w="44px"
          h="44px"
          borderRadius="full"
          align="center"
          justify="center"
          bg={on ? "yellow" : colors.ringBg}
          color={on ? "background" : "inherit"}
          transform={on && !reduce ? "rotate(45deg)" : "none"}
          transition="all 0.4s cubic-bezier(0.22,1,0.36,1)"
          aria-hidden="true"
        >
          <FiArrowUpRight />
        </Flex>
      </Grid>
      <VisuallyHidden>{isWa ? ": escribime con el mensaje ya cargado" : `: ${ch.handle}`} (se abre en una pestaña nueva)</VisuallyHidden>
    </>
  );

  return (
    <Box as="li" borderTop="1px solid" borderColor={colors.line}>
      {isWa ? (
        <WhatsAppButton as={chakra.a} origen="contacto" mensaje={WHATSAPP_MESSAGE} {...common}>
          {content}
        </WhatsAppButton>
      ) : (
        <chakra.a
          href={ch.href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackSocial({ red: ch.id, origen: "contacto" })}
          {...common}
        >
          {content}
        </chakra.a>
      )}
    </Box>
  );
};

const ContactoB = ({ number = "04" }) => {
  const reduce = useReducedMotion();
  const [finePointer] = useMediaQuery("(hover: hover) and (pointer: fine)", { ssr: false });
  const isMd = useBreakpointValue({ base: false, md: true }, { ssr: false });
  const canHover = finePointer && Boolean(isMd);
  const [active, setActive] = useState(null);

  const colors = {
    accent: useColorModeValue("green", "yellow"),
    ring: useColorModeValue("green", "yellow"),
    muted: useColorModeValue("blackAlpha.700", "whiteAlpha.700"),
    line: useColorModeValue("blackAlpha.300", "whiteAlpha.300"),
    ringBg: useColorModeValue("blackAlpha.100", "whiteAlpha.100"),
  };

  const reveal = (delay = 0) => ({
    initial: reduce ? false : { opacity: 0, y: 40 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: 0.8, ease: EASE, delay },
  });

  return (
    <MotionConfig reducedMotion="user">
      <Box as="section" id="contacto" aria-labelledby="contacto-title" px={{ base: 4, md: 12, xl: 24 }} pt={{ base: 20, md: 28 }} pb={{ base: 24, md: 32 }} overflowX="clip">
        <Box maxW="7xl" mx="auto">
          <Grid
            templateColumns={{ base: "1fr", lg: "1fr 1fr" }}
            gap={{ base: 6, lg: 12 }}
            alignItems="end"
            mb={{ base: 10, md: 16 }}
            px={{ base: 2, md: 0 }}
          >
            <ContactoHeader number={number} />
            <Text fontFamily="space" fontSize={{ base: "md", md: "lg" }} color={colors.muted} maxW="52ch">
              {LEAD}
            </Text>
          </Grid>

          <MotionBox {...reveal()}>
            <BigMail canHover={canHover} reduce={reduce} colors={colors} />
          </MotionBox>

          <MotionBox {...reveal(0.1)} mt={{ base: 14, md: 20 }}>
            <Flex justify="space-between" align="baseline" gap={4} mb={3} px={{ base: 2, md: 0 }} fontFamily="mono" fontSize={{ base: "xs", md: "sm" }} color={colors.accent}>
              <Text as="h3" fontFamily="mono" fontSize="inherit" fontWeight="400">02 · Otras vías</Text>
              <Text as="span" color={colors.muted} display={{ base: "none", sm: "inline" }}>{String(CHANNELS.length).padStart(2, "0")} canales</Text>
            </Flex>
            <Box as="ul" listStyleType="none" m={0} p={0} borderBottom="1px solid" borderColor={colors.line} onPointerLeave={() => setActive(null)}>
              {CHANNELS.map((ch) => (
                <ChannelRow
                  key={ch.id}
                  ch={ch}
                  active={active}
                  setActive={setActive}
                  canHover={canHover}
                  reduce={reduce}
                  colors={colors}
                />
              ))}
            </Box>
          </MotionBox>
        </Box>
      </Box>
    </MotionConfig>
  );
};

export default ContactoB;
