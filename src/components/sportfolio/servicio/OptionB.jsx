import { Box, Flex, Grid, Image, Text, chakra } from "@chakra-ui/react";
import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import matiBust from "../../../assets/mati_avatar3.webp";
import { MotionBox } from "../../ui/Motion";
import SectionHeader from "../../ui/SectionHeader";
import { useLpTokens } from "../landing-preview/useLpTokens";
import { scrollToSection } from "../../../utils/scrollToSection";
import { BRAND } from "../../../config/brand";
import { ServicioShell } from "./shared";
import { EASE, STEPS, SUBTITLE } from "./steps";

/*
 * B · Charla
 *
 * El proceso contado como lo vive el jugador: una conversación con Matías.
 * Cada paso empieza con la pregunta que hace cualquier jugador ("¿cómo se va a
 * ver?") y Matías responde con el paso. Cuando la sección entra en pantalla la
 * charla se escribe sola, con el "escribiendo…" antes de cada respuesta; al
 * final, la respuesta rápida lleva a los planes.
 *
 * Todo el texto está en el DOM desde el principio (los globos ocupan su lugar
 * aunque todavía no se vean), así que no hay saltos de layout y los lectores
 * de pantalla leen la charla completa. Con prefers-reduced-motion se ve entera.
 */

const PlainButton = chakra("button");

const ITEMS = STEPS.flatMap((s) => [
  { kind: "ask", step: s },
  { kind: "answer", step: s },
]);

const TYPING_MS = 800;
const AFTER_ASK_MS = 380;
const AFTER_ANSWER_MS = 620;

/** Avatar redondo de Matías (mismo fondo verde que la Credencial). */
const Face = ({ size }) => (
  <Box w={size} h={size} borderRadius="full" overflow="hidden" flexShrink={0} position="relative" bgGradient="radial(circle at 50% 30%, #3c7a60, #2D5A47 60%, #183326)">
    <Image src={matiBust} alt="" position="absolute" top="12%" left={0} w="100%" h="100%" objectFit="cover" objectPosition="50% 0%" draggable={false} />
  </Box>
);

const Dots = () => (
  <Flex gap="5px" align="center" h="18px" aria-hidden="true">
    {[0, 1, 2].map((i) => (
      <MotionBox
        key={i}
        w="7px"
        h="7px"
        borderRadius="full"
        bg="whiteAlpha.700"
        animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
        transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }}
      />
    ))}
  </Flex>
);

/** Globo del jugador (derecha). */
const Ask = ({ step, shown }) => (
  <MotionBox
    alignSelf="flex-end"
    maxW={{ base: "82%", md: "70%" }}
    initial={false}
    animate={shown ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 12, scale: 0.97 }}
    transition={{ duration: 0.3, ease: EASE }}
    sx={{ transformOrigin: "100% 100%" }}
  >
    <Box px={4} py={2.5} borderRadius="18px" borderBottomRightRadius="6px" bg="beige" color="background" fontFamily="space" fontSize={{ base: "sm", md: "md" }} fontWeight="500" lineHeight="1.45">
      {step.ask}
    </Box>
  </MotionBox>
);

/** Respuesta de Matías (izquierda): el paso, con su número y título. */
const Answer = ({ step, shown, typing }) => (
  <Flex align="flex-end" gap={2.5} maxW={{ base: "94%", md: "84%" }} position="relative">
    <Box opacity={shown || typing ? 1 : 0} transition="opacity 0.2s ease" display={{ base: "none", sm: "block" }}>
      <Face size="30px" />
    </Box>
    <Box position="relative" flex="1" minW={0}>
      <MotionBox
        initial={false}
        animate={shown ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 12, scale: 0.97 }}
        transition={{ duration: 0.32, ease: EASE }}
        sx={{ transformOrigin: "0% 100%" }}
      >
        <Box as="article" px={4} py={3.5} borderRadius="18px" borderBottomLeftRadius="6px" bg="#1B1B1B" border="1px solid" borderColor="whiteAlpha.100">
          <Flex align="baseline" gap={2.5} mb={1.5}>
            <Text fontFamily="space" fontSize="xs" fontWeight="bold" letterSpacing="0.2em" color="yellow">
              {step.n}
            </Text>
            <Text as="h3" fontWeight="800" fontSize={{ base: "md", md: "lg" }} textTransform="uppercase" color="beige" lineHeight="1.1">
              {step.title}
            </Text>
          </Flex>
          <Text fontFamily="space" fontSize={{ base: "sm", md: "15px" }} color="whiteAlpha.800" lineHeight="1.55">
            {step.text}
          </Text>
        </Box>
      </MotionBox>
      {/* "Escribiendo…" en el mismo lugar donde va a aparecer la respuesta */}
      {typing && (
        <MotionBox
          position="absolute"
          left={0}
          bottom={0}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2, ease: EASE }}
          sx={{ transformOrigin: "0% 100%" }}
        >
          <Box px={4} py={3} borderRadius="18px" borderBottomLeftRadius="6px" bg="#1B1B1B" border="1px solid" borderColor="whiteAlpha.100">
            <Dots />
          </Box>
        </MotionBox>
      )}
    </Box>
  </Flex>
);

const OptionB = () => {
  const t = useLpTokens();
  const reduced = useReducedMotion();
  const chatRef = useRef(null);
  const inView = useInView(chatRef, { once: true, amount: 0.3 });
  const [count, setCount] = useState(0);
  const [typing, setTyping] = useState(-1);

  useEffect(() => {
    if (!inView || reduced) return undefined;
    const timers = [];
    let at = 250;
    ITEMS.forEach((it, i) => {
      if (it.kind === "answer") {
        timers.push(setTimeout(() => setTyping(i), at));
        at += TYPING_MS;
      }
      timers.push(
        setTimeout(() => {
          setTyping(-1);
          setCount(i + 1);
        }, at)
      );
      at += it.kind === "ask" ? AFTER_ASK_MS : AFTER_ANSWER_MS;
    });
    return () => timers.forEach(clearTimeout);
  }, [inView, reduced]);

  const shownCount = reduced ? ITEMS.length : count;
  const done = shownCount === ITEMS.length;
  const reached = Math.ceil(shownCount / 2) - 1;

  return (
    <ServicioShell>
      <Grid templateColumns={{ base: "1fr", lg: "5fr 7fr" }} gap={{ base: 10, lg: 16 }} alignItems="start">
        <Box position={{ base: "static", lg: "sticky" }} top="120px">
          <SectionHeader number="03" title="Desarrollo" subtitle={SUBTITLE} />
          <Text mt={4} fontFamily="space" fontSize="sm" color={t.muted} lineHeight="1.6" maxW="40ch">
            Así suele arrancar la charla: preguntás lo que cualquier jugador pregunta y te respondo con el paso que sigue.
          </Text>

          {/* Índice: se va marcando a medida que avanza la charla */}
          <Box as="ol" listStyleType="none" mt={8} display={{ base: "none", lg: "block" }} aria-label="Los cuatro pasos">
            {STEPS.map((s, i) => {
              const on = i <= reached;
              return (
                <Flex as="li" key={s.n} align="center" gap={4} py={3} borderTop="1px solid" borderColor={t.line}>
                  <Text fontFamily="space" fontSize="xs" fontWeight="bold" letterSpacing="0.2em" color={on ? t.accent : t.dim} transition="color 0.3s ease">
                    {s.n}
                  </Text>
                  <Text fontWeight="700" textTransform="uppercase" letterSpacing="0.04em" opacity={on ? 1 : 0.45} transition="opacity 0.3s ease">
                    {s.title}
                  </Text>
                  <Box ml="auto" w={2} h={2} borderRadius="full" bg={on ? t.accent : "transparent"} border="1px solid" borderColor={on ? t.accent : t.line} transition="background-color 0.3s ease, border-color 0.3s ease" />
                </Flex>
              );
            })}
          </Box>
        </Box>

        {/* Ventana de chat (siempre oscura: es una pantalla) */}
        <Box
          ref={chatRef}
          borderRadius="28px"
          bg="surface"
          border="1px solid"
          borderColor="whiteAlpha.200"
          boxShadow="0 40px 80px -30px rgba(0,0,0,0.6)"
          overflow="hidden"
          color="beige"
        >
          <Flex align="center" gap={3} px={{ base: 4, md: 6 }} py={4} borderBottom="1px solid" borderColor="whiteAlpha.100" bg="#141414">
            <Face size="42px" />
            <Box minW={0}>
              <Text fontWeight="800" fontSize="md" lineHeight="1.1" color="beige">
                {BRAND.person}
              </Text>
              <Text fontFamily="space" fontSize="xs" color={typing >= 0 ? "yellow" : "whiteAlpha.700"} mt={0.5} aria-hidden="true">
                {typing >= 0 ? "escribiendo…" : "en línea"}
              </Text>
            </Box>
            <Box ml="auto" w="9px" h="9px" borderRadius="full" bg="#3DDC84" boxShadow="0 0 0 3px rgba(61,220,132,0.18)" aria-hidden="true" />
          </Flex>

          <Flex
            direction="column"
            gap={3}
            px={{ base: 3, md: 6 }}
            py={{ base: 5, md: 7 }}
            bgGradient="radial(circle at 85% 0%, rgba(45,90,71,0.35), transparent 55%)"
          >
            {ITEMS.map((it, i) =>
              it.kind === "ask" ? (
                <Box key={`${it.step.n}-ask`} display="flex" flexDirection="column" mt={i === 0 ? 0 : 3}>
                  <Ask step={it.step} shown={i < shownCount} />
                </Box>
              ) : (
                <Answer key={`${it.step.n}-answer`} step={it.step} shown={i < shownCount} typing={typing === i} />
              )
            )}
          </Flex>

          {/* Respuesta rápida: el siguiente paso real es elegir plan */}
          <Flex align="center" gap={3} px={{ base: 3, md: 6 }} py={4} borderTop="1px solid" borderColor="whiteAlpha.100" bg="#141414" wrap="wrap">
            <Text fontFamily="space" fontSize="sm" color="whiteAlpha.700" flex="1" minW="140px">
              ¿Y cuánto sale?
            </Text>
            <PlainButton
              type="button"
              onClick={() => scrollToSection("planes")}
              minH="44px"
              px={5}
              borderRadius="full"
              bg="yellow"
              color="background"
              fontFamily="space"
              fontSize="sm"
              fontWeight="bold"
              letterSpacing="0.08em"
              textTransform="uppercase"
              transition="transform 0.2s cubic-bezier(0.23, 1, 0.32, 1), background-color 0.2s ease, box-shadow 0.3s ease"
              boxShadow={done ? "0 0 0 6px rgba(232,213,163,0.16)" : "none"}
              _hover={{ bg: "beige" }}
              _active={{ transform: "scale(0.97)" }}
              _focusVisible={{ outline: "3px solid", outlineColor: "beige", outlineOffset: "3px" }}
            >
              Ver planes →
            </PlainButton>
          </Flex>
        </Box>
      </Grid>
    </ServicioShell>
  );
};

export default OptionB;
