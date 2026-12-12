import { useEffect, useRef, useState } from "react";
import {
  Box, Flex, Grid, Image, Text, VisuallyHidden, chakra, useColorModeValue,
} from "@chakra-ui/react";
import { AnimatePresence, MotionConfig, useReducedMotion } from "framer-motion";
import { FiArrowUpRight, FiCheck, FiCopy, FiMail, FiRotateCcw, FiSend } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { MotionBox } from "../../ui/Motion";
import WhatsAppButton from "../../ui/WhatsAppButton";
import avatarBust from "../../../assets/mati_avatar3.webp";
import { BRAND, mailtoLink } from "../../../config/brand";
import { trackEmail, trackSocial } from "../../../lib/analytics";
import ContactoHeader from "./ContactoHeader";
import {
  EASE, LEAD, PROJECT_TYPES, SOCIALS, TIMINGS, buildMessage, buildSubject, findTiming, findType,
} from "./contactoContent";
import { useCopy } from "./useCopy";

/**
 * Opción C · "Brief".
 *
 * Premium y conversacional: la tarjeta verde de marca es un chat con Matías.
 * En tres toques (qué necesitás, para cuándo, cómo te llamás) el visitante
 * arma su consulta respondiendo con chips; Matías "escribe" la siguiente
 * pregunta y al final le muestra el mensaje armado para mandarlo por WhatsApp
 * o por mail. No hay backend: se abre la app con el texto cargado.
 *
 * A la izquierda, para quien no quiere conversar: el mail (se copia con un
 * click), WhatsApp y las redes.
 *
 * - El chat es un role="log": las respuestas se anuncian; el foco pasa a la
 *   siguiente pregunta después de cada respuesta.
 * - prefers-reduced-motion: sin "escribiendo…" ni entradas animadas.
 */

const TYPING_MS = 750;

const INTRO = [
  { id: "hola", from: "bot", text: "¡Hola! Soy Matías. Contame en tres toques qué tenés en mente y te dejo el mensaje armado." },
  { id: "q-tipo", from: "bot", text: "¿Qué necesitás?" },
];

const BEIGE_A = (a) => `rgba(248,246,241,${a})`;

/* ---------- Piezas del chat ---------- */

const Bubble = ({ from, children, reduce }) => {
  const me = from === "me";
  return (
    <MotionBox
      as="li"
      display="flex"
      justifyContent={me ? "flex-end" : "flex-start"}
      initial={reduce ? false : { opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, ease: EASE }}
      style={{ transformOrigin: me ? "100% 100%" : "0% 100%" }}
    >
      <Box
        maxW={{ base: "86%", md: "78%" }}
        px={4}
        py={2.5}
        borderRadius="2xl"
        borderBottomRightRadius={me ? "md" : "2xl"}
        borderBottomLeftRadius={me ? "2xl" : "md"}
        bg={me ? "yellow" : BEIGE_A(0.1)}
        color={me ? "background" : "beige"}
        fontFamily="space"
        fontSize={{ base: "sm", md: "md" }}
        fontWeight={me ? "600" : "500"}
        lineHeight="1.45"
      >
        <VisuallyHidden>{me ? "Vos: " : "Matías: "}</VisuallyHidden>
        {children}
      </Box>
    </MotionBox>
  );
};

const Typing = () => (
  <MotionBox as="li" display="flex" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} aria-hidden="true">
    <Flex gap={1.5} px={4} py={3.5} borderRadius="2xl" borderBottomLeftRadius="md" bg={BEIGE_A(0.1)}>
      {[0, 1, 2].map((i) => (
        <MotionBox
          key={i}
          w="7px"
          h="7px"
          borderRadius="full"
          bg="beige"
          animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </Flex>
  </MotionBox>
);

/** El mensaje final, como un papel dentro del chat. */
const Preview = ({ text, reduce }) => (
  <MotionBox
    as="li"
    initial={reduce ? false : { opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.45, ease: EASE }}
  >
    <Box bg="beige" color="background" borderRadius="xl" p={{ base: 4, md: 5 }} boxShadow="0 18px 40px -18px rgba(0,0,0,0.6)">
      <Text fontFamily="mono" fontSize="11px" letterSpacing="0.12em" textTransform="uppercase" color="green" mb={2}>
        Tu mensaje
      </Text>
      <Text fontFamily="space" fontSize={{ base: "sm", md: "md" }} lineHeight="1.55" fontWeight="500">
        {text}
      </Text>
    </Box>
  </MotionBox>
);

const quickBtn = {
  display: "inline-flex",
  alignItems: "center",
  gap: 2,
  minH: "44px",
  px: 4,
  borderRadius: "full",
  border: "1px solid",
  borderColor: BEIGE_A(0.55),
  bg: "transparent",
  color: "beige",
  fontFamily: "space",
  fontWeight: "600",
  fontSize: { base: "sm", md: "md" },
  cursor: "pointer",
  textDecoration: "none",
  transition: "background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease",
  _hover: { bg: "beige", color: "green", borderColor: "beige", textDecoration: "none" },
  _focusVisible: { outline: "2px solid", outlineColor: "yellow", outlineOffset: "2px" },
};

/* ---------- Tarjeta-chat ---------- */

const ChatCard = ({ reduce }) => {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({ tipo: "", plazo: "", nombre: "" });
  const [log, setLog] = useState(INTRO);
  const [typing, setTyping] = useState(false);
  const [name, setName] = useState("");
  const [sent, setSent] = useState(null);

  const bodyRef = useRef(null);
  const composerRef = useRef(null);
  const timers = useRef([]);
  const acted = useRef(false);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // El chat baja solo (dentro de la tarjeta, sin mover la página).
  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [log, typing, reduce]);

  // Después de cada respuesta, el foco pasa al primer control de la nueva pregunta.
  useEffect(() => {
    if (!acted.current || typing) return;
    composerRef.current?.querySelector("button, input, a")?.focus({ preventScroll: true });
  }, [step, typing]);

  const message = buildMessage({ nombre: answers.nombre, tipo: answers.tipo, plazo: answers.plazo });

  const answer = (patch, myText, botReplies, nextStep) => {
    acted.current = true;
    const nextAnswers = { ...answers, ...patch };
    setAnswers(nextAnswers);
    setLog((l) => [...l, { id: `me-${step}`, from: "me", text: myText }]);
    const reply = () => {
      setLog((l) => [...l, ...botReplies(nextAnswers)]);
      setTyping(false);
      setStep(nextStep);
    };
    if (reduce) {
      reply();
      return;
    }
    setTyping(true);
    setStep(-1);
    timers.current.push(setTimeout(reply, TYPING_MS));
  };

  const pickType = (t) =>
    answer({ tipo: t.id }, t.label, () => [
      { id: "q-plazo", from: "bot", text: t.id === "otro" ? "Dale, lo charlamos. ¿Para cuándo lo necesitás?" : "Buenísimo. ¿Para cuándo lo necesitás?" },
    ], 1);

  const pickTiming = (t) =>
    answer({ plazo: t.id }, t.label, () => [{ id: "q-nombre", from: "bot", text: "Perfecto. ¿Cómo te llamás?" }], 2);

  const sendName = (value) => {
    const n = value.trim();
    answer({ nombre: n }, n || "Prefiero no decirlo", (a) => [
      { id: "listo", from: "bot", text: `${n ? `Listo, ${n}.` : "Listo."} Te dejé el mensaje armado:` },
      { id: "preview", from: "preview", text: buildMessage({ nombre: a.nombre, tipo: a.tipo, plazo: a.plazo }) },
      { id: "q-canal", from: "bot", text: "¿Por dónde te queda más cómodo seguir?" },
    ], 3);
  };

  const restart = () => {
    acted.current = true;
    timers.current.forEach(clearTimeout);
    setAnswers({ tipo: "", plazo: "", nombre: "" });
    setName("");
    setSent(null);
    setTyping(false);
    setLog(INTRO);
    setStep(0);
  };

  const type = findType(answers.tipo);
  const timing = findTiming(answers.plazo);
  const progress = Math.min(3, log.filter((m) => m.from === "me").length);

  return (
    <Flex
      direction="column"
      position="relative"
      overflow="hidden"
      h={{ base: "560px", md: "600px", lg: "min(620px, calc(100vh - 150px))" }}
      minH={{ lg: "540px" }}
      borderRadius={{ base: "2xl", md: "3xl" }}
      bgGradient="radial(circle at 22% 18%, #3E7660 0%, green 55%, #1E3F31 100%)"
      color="beige"
    >
      <Box
        position="absolute"
        inset={0}
        opacity={0.1}
        bgImage="repeating-linear-gradient(115deg, transparent 0 38px, rgba(232,213,163,0.5) 38px 39px)"
        pointerEvents="none"
        aria-hidden="true"
      />

      {/* Cabecera */}
      <Flex position="relative" align="center" gap={3} px={{ base: 4, md: 6 }} py={4} borderBottom="1px solid" borderColor={BEIGE_A(0.15)}>
        <Box w="44px" h="44px" borderRadius="full" overflow="hidden" bg="#1E3F31" flexShrink={0} border="2px solid" borderColor="yellow">
          <Image src={avatarBust} alt="" w="100%" h="100%" objectFit="cover" objectPosition="50% 12%" loading="lazy" decoding="async" />
        </Box>
        <Box minW={0} flex="1">
          <Text fontFamily="heading" fontWeight="700" fontSize={{ base: "md", md: "lg" }} lineHeight="1.1">{BRAND.person}</Text>
          <Text fontFamily="mono" fontSize="11px" color={BEIGE_A(0.8)} noOfLines={1}>Front-End Developer · React</Text>
        </Box>
        <Flex direction="column" align="flex-end" gap={1.5} flexShrink={0}>
          <Text fontFamily="mono" fontSize="11px" color="yellow">{progress}/3</Text>
          <Flex gap={1} aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <Box key={i} w="18px" h="3px" borderRadius="full" bg={i < progress ? "yellow" : BEIGE_A(0.25)} transition="background-color 0.3s ease" />
            ))}
          </Flex>
        </Flex>
      </Flex>

      {/* Conversación */}
      <Box ref={bodyRef} position="relative" flex="1" minH={0} overflowY="auto" display="flex" flexDirection="column" px={{ base: 4, md: 6 }} py={5} sx={{ scrollbarWidth: "thin", scrollbarColor: `${BEIGE_A(0.3)} transparent` }}>
        <Text fontFamily="mono" fontSize="11px" letterSpacing="0.08em" color={BEIGE_A(0.75)} textAlign="center" mb={4} aria-hidden="true">
          {"// 3 preguntas · menos de un minuto"}
        </Text>
        <Box as="ol" role="log" aria-live="polite" aria-label="Conversación con Matías" listStyleType="none" mt="auto" mb={0} mx={0} p={0} display="flex" flexDirection="column" gap={2.5}>
          {log.map((m) =>
            m.from === "preview" ? (
              <Preview key={m.id} text={m.text} reduce={reduce} />
            ) : (
              <Bubble key={m.id} from={m.from} reduce={reduce}>{m.text}</Bubble>
            ),
          )}
          <AnimatePresence>{typing && <Typing key="typing" />}</AnimatePresence>
        </Box>
      </Box>

      {/* Respuestas */}
      <Box ref={composerRef} position="relative" px={{ base: 4, md: 6 }} pt={4} pb={{ base: 4, md: 5 }} borderTop="1px solid" borderColor={BEIGE_A(0.15)} bg="rgba(11,11,11,0.16)" minH="92px">
        {step === 0 && (
          <Flex as="ul" listStyleType="none" m={0} p={0} wrap="wrap" gap={2} aria-label="Elegí qué necesitás">
            {PROJECT_TYPES.map((t) => (
              <li key={t.id}>
                <chakra.button type="button" onClick={() => pickType(t)} {...quickBtn}>{t.label}</chakra.button>
              </li>
            ))}
          </Flex>
        )}
        {step === 1 && (
          <Flex as="ul" listStyleType="none" m={0} p={0} wrap="wrap" gap={2} aria-label="Elegí para cuándo">
            {TIMINGS.map((t) => (
              <li key={t.id}>
                <chakra.button type="button" onClick={() => pickTiming(t)} {...quickBtn}>{t.label}</chakra.button>
              </li>
            ))}
          </Flex>
        )}
        {step === 2 && (
          <chakra.form
            display="flex"
            flexWrap="wrap"
            gap={2}
            onSubmit={(e) => {
              e.preventDefault();
              sendName(name);
            }}
          >
            <chakra.label htmlFor="contacto-c-nombre" srOnly>Tu nombre</chakra.label>
            <chakra.input
              id="contacto-c-nombre"
              autoComplete="name"
              placeholder="Tu nombre"
              value={name}
              onChange={(e) => setName(e.target.value)}
              flex="1 1 160px"
              minW={0}
              minH="44px"
              px={4}
              borderRadius="full"
              bg={BEIGE_A(0.12)}
              border="1px solid"
              borderColor={BEIGE_A(0.4)}
              color="beige"
              fontFamily="space"
              fontSize="md"
              _placeholder={{ color: BEIGE_A(0.75) }}
              _focus={{ outline: "none" }}
              _focusVisible={{ outline: "2px solid", outlineColor: "yellow", outlineOffset: "2px" }}
            />
            <chakra.button type="submit" {...quickBtn} bg="yellow" color="background" borderColor="yellow" _hover={{ bg: "beige", borderColor: "beige" }}>
              <FiSend aria-hidden="true" />
              Enviar
            </chakra.button>
            <chakra.button type="button" onClick={() => sendName("")} {...quickBtn} border="none" px={2} textDecoration="underline" textUnderlineOffset="3px" fontWeight="500" _hover={{ color: "yellow" }}>
              Prefiero no decirlo
            </chakra.button>
          </chakra.form>
        )}
        {step === 3 && (
          <Flex wrap="wrap" gap={2} align="center">
            <WhatsAppButton
              as={chakra.a}
              origen="contacto"
              mensaje={message}
              onClick={() => setSent("whatsapp")}
              {...quickBtn}
              bg="yellow"
              color="background"
              borderColor="yellow"
              fontWeight="700"
              _hover={{ bg: "beige", borderColor: "beige", color: "background" }}
            >
              <FaWhatsapp aria-hidden="true" />
              Seguir por WhatsApp
              <VisuallyHidden> (se abre en una pestaña nueva)</VisuallyHidden>
            </WhatsAppButton>
            <chakra.a
              href={mailtoLink(buildSubject(answers.tipo), `${message}\n\n`)}
              onClick={() => {
                trackEmail("contacto");
                setSent("mail");
              }}
              {...quickBtn}
            >
              <FiMail aria-hidden="true" />
              Por mail
            </chakra.a>
            <chakra.button type="button" onClick={restart} {...quickBtn} border="none" px={2} ml="auto" fontWeight="500" fontSize="sm" color={BEIGE_A(0.85)} _hover={{ color: "yellow" }}>
              <FiRotateCcw aria-hidden="true" />
              Empezar de nuevo
            </chakra.button>
          </Flex>
        )}
        {step === -1 && (
          <Text fontFamily="mono" fontSize="xs" color={BEIGE_A(0.75)} pt={3}>Matías está escribiendo…</Text>
        )}
        <Box aria-live="polite">
          {sent && step === 3 && (
            <Text fontFamily="space" fontSize="xs" color={BEIGE_A(0.85)} mt={3}>
              ✓ {sent === "whatsapp" ? "Se abrió WhatsApp" : "Se abrió tu app de mail"} con el mensaje listo{type ? ` (${type.label}${timing ? ` · ${timing.label.toLowerCase()}` : ""})` : ""}.
            </Text>
          )}
        </Box>
      </Box>
    </Flex>
  );
};

/* ---------- Columna izquierda: vías directas ---------- */

const Direct = ({ colors }) => {
  const { copy, copied, failed } = useCopy(BRAND.email);
  const row = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 4,
    w: "100%",
    minH: "56px",
    py: 3,
    borderTop: "1px solid",
    borderColor: colors.line,
    textAlign: "left",
    color: "inherit",
    textDecoration: "none",
    transition: "color 0.2s ease",
    _hover: { color: colors.accent, textDecoration: "none" },
    _focusVisible: { outline: "2px solid", outlineColor: colors.accent, outlineOffset: "2px" },
  };
  return (
    <Box mt={{ base: 8, lg: 10 }}>
      <Text fontFamily="mono" fontSize="xs" letterSpacing="0.08em" color={colors.accent} mb={3}>
        {"// ¿preferís escribir directo?"}
      </Text>
      <chakra.button
        type="button"
        onClick={async () => {
          if (await copy()) trackEmail("contacto");
        }}
        {...row}
        bg="transparent"
        cursor="pointer"
      >
        <Box minW={0}>
          <Text fontFamily="mono" fontSize="11px" color={colors.muted} textTransform="uppercase" letterSpacing="0.12em">Mail</Text>
          <Text fontFamily="heading" fontWeight="700" fontSize={{ base: "lg", md: "xl", xl: "2xl" }} letterSpacing="-0.01em" noOfLines={1}>
            {BRAND.email}
          </Text>
        </Box>
        <Flex as="span" align="center" gap={1.5} flexShrink={0} fontFamily="mono" fontSize="xs" color={colors.accent}>
          {copied ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
          {copied ? "copiado" : failed ? "error" : "copiar"}
        </Flex>
      </chakra.button>
      <VisuallyHidden aria-live="polite">{copied ? "Mail copiado al portapapeles" : ""}</VisuallyHidden>
      <WhatsAppButton as={chakra.a} origen="contacto" {...row}>
        <Box minW={0}>
          <Text fontFamily="mono" fontSize="11px" color={colors.muted} textTransform="uppercase" letterSpacing="0.12em">WhatsApp</Text>
          <Text fontFamily="heading" fontWeight="700" fontSize={{ base: "lg", md: "xl", xl: "2xl" }} letterSpacing="-0.01em">
            {BRAND.whatsapp.display}
          </Text>
        </Box>
        <FiArrowUpRight aria-hidden="true" />
        <VisuallyHidden> (se abre en una pestaña nueva)</VisuallyHidden>
      </WhatsAppButton>
      <Flex borderTop="1px solid" borderBottom="1px solid" borderColor={colors.line} wrap="wrap" columnGap={5}>
        {SOCIALS.map((s) => (
          <chakra.a
            key={s.red}
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackSocial({ red: s.red, origen: "contacto" })}
            display="inline-flex"
            alignItems="center"
            gap={1}
            minH="48px"
            fontFamily="space"
            fontWeight="600"
            fontSize="sm"
            color="inherit"
            _hover={{ color: colors.accent }}
            _focusVisible={{ outline: "2px solid", outlineColor: colors.accent, outlineOffset: "2px" }}
          >
            {s.label}
            <FiArrowUpRight aria-hidden="true" />
            <VisuallyHidden> (se abre en una pestaña nueva)</VisuallyHidden>
          </chakra.a>
        ))}
      </Flex>
    </Box>
  );
};

const CARD_REVEAL = {
  hidden: { clipPath: "inset(100% 0% 0% 0% round 28px)" },
  show: { clipPath: "inset(0% 0% 0% 0% round 28px)" },
};

const ContactoC = ({ number = "04" }) => {
  const reduce = useReducedMotion();
  const colors = {
    accent: useColorModeValue("green", "yellow"),
    muted: useColorModeValue("blackAlpha.700", "whiteAlpha.700"),
    line: useColorModeValue("blackAlpha.300", "whiteAlpha.300"),
  };

  return (
    <MotionConfig reducedMotion="user">
      <Box as="section" id="contacto" aria-labelledby="contacto-title" px={{ base: 4, md: 12, xl: 24 }} pt={{ base: 20, md: 28 }} pb={{ base: 24, md: 32 }}>
        <Grid
          maxW="7xl"
          mx="auto"
          templateColumns={{ base: "minmax(0, 1fr)", lg: "minmax(0, 5fr) minmax(0, 7fr)" }}
          templateAreas={{ base: `"intro" "chat" "direct"`, lg: `"intro chat" "direct chat"` }}
          templateRows={{ lg: "auto 1fr" }}
          columnGap={{ lg: 14, xl: 20 }}
          rowGap={{ base: 10, lg: 0 }}
        >
          <MotionBox
            gridArea="intro"
            alignSelf="end"
            px={{ base: 2, md: 0 }}
            initial={reduce ? false : { opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <ContactoHeader number={number} size="md" />
            <Text fontFamily="space" fontSize={{ base: "md", md: "lg" }} color={colors.muted} mt={5} maxW="44ch">
              {LEAD}
            </Text>
          </MotionBox>

          {/* Mobile: el chat va antes que las vías directas (es el protagonista). */}
          <MotionBox gridArea="chat" alignSelf="center" initial={reduce ? false : "hidden"} whileInView="show" viewport={{ once: true, amount: 0.1 }}>
            <MotionBox variants={CARD_REVEAL} transition={{ duration: 0.9, ease: EASE }}>
              <ChatCard reduce={reduce} />
            </MotionBox>
          </MotionBox>

          <Box gridArea="direct" alignSelf="start" px={{ base: 2, md: 0 }}>
            <Direct colors={colors} />
          </Box>
        </Grid>
      </Box>
    </MotionConfig>
  );
};

export default ContactoC;
