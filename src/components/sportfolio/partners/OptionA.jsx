import { useRef, useState } from "react";
import { Box, Flex, Image, Link, Text, VisuallyHidden, chakra } from "@chakra-ui/react";
import {
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useVelocity,
} from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import { useLpTokens } from "../landing-preview/useLpTokens";
import ledWordmark from "../../../assets/partners/led_wordmark.webp";
import { BRAND } from "../../../config/brand";
import { PARTNER, SHARED_PLAYERS, SIDES } from "./alliance";
import { Eyebrow, PartnerLink } from "./shared";

const PlainButton = chakra("button");
const ease = [0.22, 1, 0.36, 1];

/*
 * A · Cartel LED
 * Los carteles de publicidad del borde de la cancha, con el nombre del partner
 * (LED Sports, el juego de palabras viene solo). Las dos pantallas corren solas
 * y aceleran con la velocidad del scroll: si se scrollea hacia arriba, invierten
 * el sentido. Los puntos de las letras son un mask de CSS sobre el texto real.
 */

/** Texto en "matriz de LEDs": el mask recorta el texto en puntos. */
const dots = (pitch) => ({
  WebkitMaskImage: `radial-gradient(circle at center, #000 ${pitch * 0.34}px, transparent ${pitch * 0.44}px)`,
  maskImage: `radial-gradient(circle at center, #000 ${pitch * 0.34}px, transparent ${pitch * 0.44}px)`,
  WebkitMaskSize: `${pitch}px ${pitch}px`,
  maskSize: `${pitch}px ${pitch}px`,
});

/** Un tramo del cartel: segmentos de texto con su color de LED. */
const Run = ({ items, size, pitch }) => (
  <Flex align="center" flexShrink={0} sx={{ filter: "drop-shadow(0 0 6px rgba(245,160,15,0.35))" }}>
    {items.map((it, i) => (
      <Text
        key={i}
        as="span"
        fontFamily="heading"
        fontWeight="800"
        fontSize={size}
        lineHeight="1"
        letterSpacing="0.04em"
        textTransform="uppercase"
        whiteSpace="nowrap"
        color={it.color}
        px={{ base: 3, md: 5 }}
        sx={dots(pitch)}
      >
        {it.text}
      </Text>
    ))}
  </Flex>
);

/**
 * Cinta infinita: dos copias del tramo; el desplazamiento se envuelve en el
 * ancho de una copia. Avanza por tiempo y suma la velocidad del scroll.
 */
const Ticker = ({ items, size, pitch, dir = -1, base = 38, running, reduce }) => {
  const trackRef = useRef(null);
  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });

  useAnimationFrame((_, delta) => {
    if (!running || reduce || !trackRef.current) return;
    const w = trackRef.current.scrollWidth / 2 || 1;
    const v = velocity.get();
    const boost = 1 + Math.min(Math.abs(v) / 220, 7);
    const sense = v < -8 ? -1 : 1;
    let next = x.get() + dir * sense * base * boost * (delta / 1000);
    next = (((next % w) + w) % w) - w; // siempre en [-w, 0)
    x.set(next);
  });

  return (
    <Box overflow="hidden" aria-hidden="true">
      <MotionBox ref={trackRef} display="flex" w="max-content" style={{ x }}>
        <Run items={items} size={size} pitch={pitch} />
        <Run items={items} size={size} pitch={pitch} />
      </MotionBox>
    </Box>
  );
};

/** La pantalla: carcasa, LEDs apagados de fondo y un brillo sobre el vidrio. */
const Board = ({ h, children }) => (
  <Box
    position="relative"
    bg="#090909"
    borderY="1px solid"
    borderColor="whiteAlpha.200"
    boxShadow="inset 0 0 0 6px #151515, inset 0 0 0 7px rgba(255,255,255,0.06)"
    h={h}
    display="flex"
    alignItems="center"
    overflow="hidden"
    _before={{
      content: '""',
      position: "absolute",
      inset: "7px",
      bgImage: "radial-gradient(circle at center, rgba(255,255,255,0.07) 1px, transparent 1.6px)",
      bgSize: { base: "5px 5px", md: "6px 6px" },
      pointerEvents: "none",
    }}
    _after={{
      content: '""',
      position: "absolute",
      inset: 0,
      bgGradient: "linear(to-b, rgba(255,255,255,0.06), transparent 40%)",
      pointerEvents: "none",
    }}
  >
    <Box position="relative" w="100%">
      {children}
    </Box>
  </Box>
);

const PauseIcon = ({ paused }) => (
  <Box as="svg" viewBox="0 0 16 16" w="14px" h="14px" fill="currentColor" aria-hidden="true">
    {paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z" />}
  </Box>
);

const BRAND_RUN = [
  { text: PARTNER.name, color: "ledOrange" },
  { text: "×", color: "whiteAlpha.700" },
  { text: BRAND.service, color: "yellow" },
  { text: "·", color: "whiteAlpha.500" },
  { text: SIDES[1].role, color: "beige" },
  { text: "+", color: "ledOrange" },
  { text: SIDES[0].role, color: "beige" },
  { text: "·", color: "whiteAlpha.500" },
];

const PLAYERS_RUN = SHARED_PLAYERS.flatMap((p) => [
  { text: p.name, color: "beige" },
  { text: p.club, color: "ledOrange" },
  { text: "/", color: "whiteAlpha.400" },
]);

const PartnersA = () => {
  const t = useLpTokens();
  const reduce = useReducedMotion();
  const boardsRef = useRef(null);
  const inView = useInView(boardsRef, { margin: "200px 0px" });
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const running = inView && !paused && !hovered;

  return (
    <Box as="section" aria-label={`En colaboración con ${PARTNER.name}`} position="relative" py={{ base: 14, md: 20 }} overflowX="clip">
      {/* Encabezado: quién es el partner y qué hace */}
      <MotionBox
        maxW="6xl"
        mx="auto"
        px={{ base: 6, md: 12, lg: 0 }}
        initial={reduce ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.7, ease }}
      >
        <Flex direction={{ base: "column", md: "row" }} align={{ base: "flex-start", md: "flex-end" }} justify="space-between" gap={{ base: 6, md: 10 }}>
          <Box>
            <Eyebrow mb={4}>En colaboración con</Eyebrow>
            <Flex align="center" gap={{ base: 4, md: 5 }} wrap="wrap">
              <Link
                href={PARTNER.url}
                target="_blank"
                rel="noopener noreferrer"
                display="inline-flex"
                alignItems="center"
                minH="44px"
                px={4}
                py={2.5}
                bg="background"
                borderRadius="lg"
                border="1px solid"
                borderColor="whiteAlpha.200"
                transition="border-color 0.25s ease"
                _hover={{ borderColor: "ledOrange" }}
                _focusVisible={{ outline: "2px solid", outlineColor: t.accent, outlineOffset: "3px" }}
              >
                <Image src={ledWordmark} alt={`${PARTNER.name} (se abre en una pestaña nueva)`} h={{ base: "26px", md: "32px" }} w="auto" loading="lazy" decoding="async" />
              </Link>
              <Text fontFamily="space" fontSize="sm" color={t.muted} maxW="16ch" lineHeight="1.3">
                {PARTNER.role}
              </Text>
            </Flex>
          </Box>

          <Box maxW={{ md: "46ch" }}>
            <Text as="h2" fontFamily="heading" fontWeight="700" fontSize={{ base: "xl", md: "2xl" }} lineHeight="1.2" textTransform="uppercase">
              La web y la marca del jugador,{" "}
              <Box as="span" color={t.accent}>
                en el mismo equipo.
              </Box>
            </Text>
            <Text mt={3} fontFamily="space" fontSize={{ base: "sm", md: "md" }} color={t.muted} lineHeight="1.6">
              {PARTNER.name} pone el contenido y la estrategia de marca; acá se diseña y se construye la web que lo muestra.
            </Text>
          </Box>
        </Flex>
      </MotionBox>

      {/* Los carteles: ancho completo, como el perímetro de una cancha */}
      <MotionBox
        ref={boardsRef}
        mt={{ base: 10, md: 14 }}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        initial={reduce ? false : { opacity: 0, scaleX: 0.92 }}
        whileInView={{ opacity: 1, scaleX: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.9, ease }}
      >
        <Board h={{ base: "76px", md: "124px" }}>
          <Ticker items={BRAND_RUN} size={{ base: "34px", md: "64px" }} pitch={5} dir={-1} base={42} running={running} reduce={reduce} />
        </Board>
        <Box h={{ base: 2, md: 3 }} />
        <Board h={{ base: "48px", md: "68px" }}>
          <Ticker items={PLAYERS_RUN} size={{ base: "18px", md: "30px" }} pitch={3} dir={1} base={30} running={running} reduce={reduce} />
        </Board>
        {/* Reflejo sobre el césped */}
        <Box
          h={{ base: "28px", md: "40px" }}
          bgGradient="linear(to-b, rgba(45,90,71,0.55), transparent)"
          position="relative"
          _before={{
            content: '""',
            position: "absolute",
            inset: 0,
            bgImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.035) 0 120px, transparent 120px 240px)",
            maskImage: "linear-gradient(to bottom, #000, transparent)",
            WebkitMaskImage: "linear-gradient(to bottom, #000, transparent)",
          }}
          _after={{
            content: '""',
            position: "absolute",
            left: "10%",
            right: "10%",
            top: 0,
            h: "60%",
            bgGradient: "radial(ellipse at top, rgba(245,160,15,0.22), transparent 70%)",
            filter: "blur(6px)",
          }}
        />
      </MotionBox>

      <VisuallyHidden>
        <p>
          Jugadores que trabajan con {PARTNER.name} y tienen su web: {SHARED_PLAYERS.map((p) => `${p.name} (${p.club})`).join(", ")}.
        </p>
      </VisuallyHidden>

      {/* Pie: leyenda del cartel, pausa y CTA */}
      <Flex
        maxW="6xl"
        mx="auto"
        mt={{ base: 4, md: 5 }}
        px={{ base: 6, md: 12, lg: 0 }}
        align="center"
        justify="space-between"
        gap={4}
        wrap="wrap"
      >
        <Flex align="center" gap={3}>
          {!reduce && (
            <PlainButton
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
              aria-label={paused ? "Reanudar los carteles" : "Pausar los carteles"}
              display="inline-flex"
              alignItems="center"
              justifyContent="center"
              w="44px"
              h="44px"
              flexShrink={0}
              borderRadius="full"
              border="1px solid"
              borderColor={t.line}
              color={t.muted}
              transition="border-color 0.2s ease, color 0.2s ease"
              _hover={{ borderColor: t.accent, color: t.accent }}
              _focusVisible={{ outline: "2px solid", outlineColor: t.accent, outlineOffset: "2px" }}
            >
              <PauseIcon paused={paused} />
            </PlainButton>
          )}
          <Text fontFamily="space" fontSize="xs" color={t.dim} lineHeight="1.5" maxW="44ch">
            En la pantalla de abajo: jugadores que trabajan con {PARTNER.name} y ya tienen su web.
          </Text>
        </Flex>
        <PartnerLink />
      </Flex>
    </Box>
  );
};

export default PartnersA;
