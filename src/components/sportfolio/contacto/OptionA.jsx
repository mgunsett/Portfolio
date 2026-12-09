import { Box, Flex, Grid, Icon, Image, Text, chakra, useColorModeValue } from "@chakra-ui/react";
import { useRef, useState } from "react";
import { useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { MdMailOutline, MdSend } from "react-icons/md";
import { FaLinkedin } from "react-icons/fa";
import matiBust from "../../../assets/mati_avatar3.webp";
import { MotionBox } from "../../ui/Motion";
import SectionHeader from "../../ui/SectionHeader";
import WhatsAppButton from "../../ui/WhatsAppButton";
import { BRAND, displayName } from "../../../config/brand";
import { useLpTokens } from "../landing-preview/useLpTokens";
import { FirstTalk } from "../planes/shared";
import { CHAT_HINT, INVITE, LINKEDIN_DISPLAY, QUESTION, WA_MESSAGE, NO_MOTION } from "./constants";
import { ContactoShell, LinkedInLink, MailLink } from "./shared";

/*
 * A · Borrador (animación de scroll)
 *
 * El cierre es una conversación de WhatsApp que ya empezó. Al bajar, Matías
 * "escribe": aparecen sus mensajes (la pregunta y la invitación de la
 * original), un sticker suyo y las otras dos vías como tarjetas adjuntas. En
 * el tramo final se tipea solo, en la caja de texto, el mensaje que de verdad
 * llega cargado al chat. Al visitante le queda un único gesto: enviar.
 *
 * Sin pin: la página scrollea normal y el recorrido se mide sobre el propio
 * chat. Con prefers-reduced-motion (o si se entra al chat con el teclado) se
 * ve la conversación completa y el mensaje entero.
 */

/* Línea de tiempo del chat (0 → 1): cuándo empieza a "escribir" y cuándo aparece cada mensaje. */
const T = {
  q: { from: 0.04, at: 0.16 },
  invite: { from: 0.2, at: 0.32 },
  sticker: { from: 0.36, at: 0.46 },
  mail: { from: 0.5, at: 0.6 },
  linkedin: { from: 0.64, at: 0.74 },
};
/*
 * El tipeo tiene su propio tramo, medido sobre la caja de texto: arranca
 * cuando la caja entra entera en pantalla y termina un tercio de pantalla
 * más abajo. Así nunca se escribe fuera de cuadro.
 */
const TYPE = { from: 0.05, to: 0.8, ready: 0.92 };
const TYPING = [T.q, T.invite, T.sticker, T.mail, T.linkedin];
const isTyping = (v) => TYPING.some((s) => v > s.from + 0.005 && v < s.at);

const PlainButton = chakra("span");

/** Tokens del chat según el modo: el "teléfono" respeta la página, no es siempre oscuro. */
const useChatTokens = () => ({
  frame: useColorModeValue("white", "surface"),
  wall: useColorModeValue("claro", "background"),
  dotWall: useColorModeValue("rgba(45,90,71,0.10)", "rgba(248,246,241,0.05)"),
  inBubble: useColorModeValue("white", "#1b1d1c"),
  inBorder: useColorModeValue("blackAlpha.100", "whiteAlpha.100"),
  field: useColorModeValue("white", "#1b1d1c"),
  outInk: useColorModeValue("claro", "beige"),
  shadow: useColorModeValue("0 30px 70px -35px rgba(11,11,11,0.45)", "0 30px 80px -30px rgba(0,0,0,0.8)"),
});

/* ---------- Piezas del chat ---------- */

const Dots = ({ bg }) => (
  <Flex gap="4px" px={3.5} py={3} bg={bg} borderRadius="16px" borderTopLeftRadius="4px" w="fit-content" aria-hidden="true">
    {[0, 1, 2].map((i) => (
      <Box
        key={i}
        w="6px"
        h="6px"
        borderRadius="full"
        bg="currentColor"
        opacity={0.5}
        sx={{
          animation: `chatDot 1s ${i * 0.15}s infinite ease-in-out`,
          "@keyframes chatDot": { "0%, 60%, 100%": { transform: "translateY(0)" }, "30%": { transform: "translateY(-4px)" } },
          ...NO_MOTION,
        }}
      />
    ))}
  </Flex>
);

/**
 * Un renglón del chat. Ocupa su lugar desde el principio (no hay saltos de
 * layout): antes de su tramo está vacío, después muestra "escribiendo" y al
 * final el mensaje.
 */
const Beat = ({ p, step, children, dotsBg }) => {
  const opacity = useTransform(p, [step.at, step.at + 0.04], [0, 1]);
  const y = useTransform(p, [step.at, step.at + 0.04], [10, 0]);
  const dots = useTransform(p, [step.from, step.from + 0.02, step.at - 0.01, step.at], [0, 1, 1, 0]);
  return (
    <Box position="relative">
      <MotionBox position="absolute" top={0} left={0} style={{ opacity: dots }}>
        <Dots bg={dotsBg} />
      </MotionBox>
      <MotionBox style={{ opacity, y }} sx={{ transformOrigin: "0% 0%" }}>
        {children}
      </MotionBox>
    </Box>
  );
};

const Incoming = ({ children, ...props }) => {
  const c = useChatTokens();
  return (
    <Box
      bg={c.inBubble}
      border="1px solid"
      borderColor={c.inBorder}
      borderRadius="16px"
      borderTopLeftRadius="4px"
      px={4}
      py={2.5}
      maxW="88%"
      w="fit-content"
      fontFamily="space"
      fontSize={{ base: "sm", md: "md" }}
      lineHeight="1.5"
      {...props}
    >
      {children}
    </Box>
  );
};

/** Tarjeta adjunta (mail / LinkedIn): todo el globo es el link. */
const Attachment = ({ as, icon, iconBg, iconColor, label, value, action }) => {
  const Comp = as;
  const c = useChatTokens();
  const t = useLpTokens();
  return (
    <Comp
      display="flex"
      alignItems="center"
      gap={3}
      w={{ base: "100%", md: "fit-content" }}
      maxW="100%"
      minH="56px"
      bg={c.inBubble}
      border="1px solid"
      borderColor={c.inBorder}
      borderRadius="16px"
      borderTopLeftRadius="4px"
      p={2.5}
      pr={4}
      transition="border-color 0.2s ease, transform 0.16s ease-out"
      _hover={{ textDecoration: "none", borderColor: "green" }}
      _active={{ transform: "scale(0.98)" }}
      _focusVisible={{ outline: "2px solid", outlineColor: t.accent, outlineOffset: "2px" }}
      sx={NO_MOTION}
    >
      <Flex w="40px" h="40px" flexShrink={0} align="center" justify="center" borderRadius="10px" bg={iconBg} color={iconColor}>
        <Icon as={icon} boxSize="20px" aria-hidden="true" />
      </Flex>
      <Box minW={0}>
        <Text fontFamily="space" fontSize="10px" fontWeight="700" letterSpacing="0.18em" textTransform="uppercase" color={t.accent}>
          {label}
        </Text>
        <Text fontFamily="space" fontWeight="600" fontSize={{ base: "13px", md: "sm" }} noOfLines={1} wordBreak="break-all">
          {value}
        </Text>
      </Box>
      <Text as="span" ml="auto" pl={2} whiteSpace="nowrap" flexShrink={0} fontFamily="space" fontSize="xs" fontWeight="700" color={t.accent} aria-hidden="true">
        {action}
      </Text>
    </Comp>
  );
};

/** La caja de texto con el mensaje tipeándose + enviar. Es UN solo link a WhatsApp. */
const Composer = ({ q }) => {
  const c = useChatTokens();
  const t = useLpTokens();
  const typed = useTransform(q, [TYPE.from, TYPE.to], [0, WA_MESSAGE.length]);
  const text = useTransform(typed, (n) => WA_MESSAGE.slice(0, Math.round(n)));
  const placeholder = useTransform(typed, (n) => (n < 0.5 ? 1 : 0));
  const ring = useTransform(q, [TYPE.to, TYPE.ready], [0, 1]);

  return (
    <WhatsAppButton
      as={chakra.a}
      origen="contacto"
      aria-label={`Enviar por WhatsApp: “${WA_MESSAGE}”`}
      display="flex"
      alignItems="flex-end"
      gap={2}
      _hover={{ textDecoration: "none" }}
      _focusVisible={{ outline: "none" }}
      sx={{ "&:focus-visible .send": { outline: "3px solid", outlineColor: t.accent, outlineOffset: "3px" }, "&:hover .send": { filter: "brightness(1.18)" }, "&:hover .field, &:focus-visible .field": { borderColor: "green" }, "&:active .send": { transform: "scale(0.94)" }, ...NO_MOTION }}
      className="chat-composer"
    >
      <Box
        className="field"
        flex="1"
        minW={0}
        position="relative"
        transition="border-color 0.2s ease"
        bg={c.field}
        border="1px solid"
        borderColor={c.inBorder}
        borderRadius="22px"
        px={4}
        py={2.5}
        minH="48px"
        fontFamily="space"
        fontSize={{ base: "sm", md: "md" }}
        lineHeight="1.5"
        aria-hidden="true"
      >
        <MotionBox as="span" position="absolute" left={4} top="11px" color={t.dim} style={{ opacity: placeholder }}>
          Mensaje
        </MotionBox>
        <MotionBox as="span">{text}</MotionBox>
        <Box
          as="span"
          display="inline-block"
          w="2px"
          h="1.1em"
          ml="1px"
          bg="green"
          verticalAlign="text-bottom"
          sx={{ animation: "caret 1s steps(1) infinite", "@keyframes caret": { "50%": { opacity: 0 } }, ...NO_MOTION }}
        />
      </Box>
      <Box position="relative" flexShrink={0}>
        <MotionBox
          position="absolute"
          inset="-6px"
          borderRadius="full"
          border="2px solid"
          borderColor="green"
          style={{ opacity: ring }}
          sx={{ animation: "sendPulse 1.8s ease-out infinite", "@keyframes sendPulse": { "0%": { transform: "scale(0.9)" }, "70%, 100%": { transform: "scale(1.25)", opacity: 0 } }, ...NO_MOTION }}
          aria-hidden="true"
        />
        <PlainButton
          className="send"
          display="flex"
          alignItems="center"
          justifyContent="center"
          w="48px"
          h="48px"
          borderRadius="full"
          bg="green"
          color={c.outInk}
          transition="filter 0.2s ease, transform 0.16s ease-out"
          aria-hidden="true"
        >
          <Icon as={MdSend} boxSize="22px" />
        </PlainButton>
      </Box>
    </WhatsAppButton>
  );
};

/* ---------- Sección ---------- */

const OptionA = ({ number = "06" }) => {
  const t = useLpTokens();
  const c = useChatTokens();
  const reduced = useReducedMotion();
  const chatRef = useRef(null);
  const [opened, setOpened] = useState(false);
  const composerRef = useRef(null);
  // Mensajes: desde que asoma el chat hasta que su borde inferior entra en pantalla.
  const { scrollYProgress } = useScroll({ target: chatRef, offset: ["start 0.9", "end 1"] });
  // Tipeo: desde que la caja de texto se ve entera hasta que sube un tercio de pantalla.
  const { scrollYProgress: composerProgress } = useScroll({ target: composerRef, offset: ["end 1", "end 0.62"] });
  const full = useMotionValue(1);
  const p = reduced || opened ? full : scrollYProgress;
  const q = reduced || opened ? full : composerProgress;

  const [typing, setTyping] = useState(false);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const next = !reduced && !opened && isTyping(v);
    if (next !== typing) setTyping(next);
  });

  return (
    <ContactoShell>
      <Grid templateColumns={{ base: "minmax(0, 1fr)", lg: "minmax(0, 5fr) minmax(0, 6fr)" }} gap={{ base: 10, lg: 16 }} alignItems="center">
        <Box>
          <SectionHeader number={number} title="Contacto" />
          <Text mt={5} fontFamily="space" fontSize={{ base: "lg", md: "xl" }} lineHeight="1.5" maxW="26ch">
            {CHAT_HINT}
          </Text>
          <FirstTalk mt={6} color={t.accent} />
        </Box>

        {/* Ventana de chat */}
        <Box
          ref={chatRef}
          onFocusCapture={() => setOpened(true)}
          w="100%"
          maxW="520px"
          mx={{ base: "auto", lg: 0 }}
          justifySelf={{ lg: "end" }}
          bg={c.frame}
          border="1px solid"
          borderColor={t.line}
          borderRadius={{ base: "24px", md: "28px" }}
          overflow="hidden"
          boxShadow={c.shadow}
        >
          {/* Cabecera */}
          <Flex align="center" gap={3} px={{ base: 4, md: 5 }} py={3.5} borderBottom="1px solid" borderColor={t.line}>
            <Box w="44px" h="44px" borderRadius="full" overflow="hidden" bg="green" flexShrink={0}>
              <Image src={matiBust} alt="" w="100%" h="100%" objectFit="cover" objectPosition="50% 12%" transform="scale(1.25)" loading="lazy" decoding="async" />
            </Box>
            <Box minW={0}>
              <Text as="h3" fontWeight="700" fontSize={{ base: "sm", md: "md" }} noOfLines={1}>
                {displayName()}
              </Text>
              <Text fontFamily="space" fontSize="xs" color={typing ? t.accent : t.muted} aria-live="off">
                {typing ? "escribiendo…" : BRAND.whatsapp.display}
              </Text>
            </Box>
          </Flex>

          {/* Conversación */}
          <Flex
            direction="column"
            gap={3}
            px={{ base: 3.5, md: 5 }}
            pt={5}
            pb={4}
            bg={c.wall}
            bgImage={`radial-gradient(${c.dotWall} 1px, transparent 1px)`}
            bgSize="16px 16px"
            color={t.muted}
          >
            <Beat p={p} step={T.q} dotsBg={c.inBubble}>
              <Incoming>{QUESTION}</Incoming>
            </Beat>
            <Beat p={p} step={T.invite} dotsBg={c.inBubble}>
              <Incoming>{INVITE}</Incoming>
            </Beat>
            <Beat p={p} step={T.sticker} dotsBg={c.inBubble}>
              <Image
                src={matiBust}
                alt="Sticker de Matías sonriendo"
                w={{ base: "112px", md: "132px" }}
                h="auto"
                loading="lazy"
                decoding="async"
                filter="drop-shadow(2px 0 0 #fff) drop-shadow(-2px 0 0 #fff) drop-shadow(0 2px 0 #fff) drop-shadow(0 -2px 0 #fff) drop-shadow(0 8px 12px rgba(0,0,0,0.3))"
                transform="rotate(-4deg)"
              />
            </Beat>
            <Beat p={p} step={T.mail} dotsBg={c.inBubble}>
              <Attachment as={MailLink} icon={MdMailOutline} iconBg="green" iconColor="beige" label="Email" value={BRAND.email} action="Escribir" />
            </Beat>
            <Beat p={p} step={T.linkedin} dotsBg={c.inBubble}>
              <Attachment as={LinkedInLink} icon={FaLinkedin} iconBg="yellow" iconColor="background" label="LinkedIn" value={LINKEDIN_DISPLAY} action="Ver perfil" />
            </Beat>
          </Flex>

          {/* Caja de texto: el CTA */}
          <Box ref={composerRef} px={{ base: 3, md: 4 }} py={3} bg={c.frame} borderTop="1px solid" borderColor={t.line}>
            <Composer q={q} />
          </Box>
        </Box>
      </Grid>
    </ContactoShell>
  );
};

export default OptionA;
