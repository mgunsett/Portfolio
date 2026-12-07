import { Box, Button, Flex, Grid, Image, Text, chakra } from "@chakra-ui/react";
import { useRef, useState } from "react";
import { AnimatePresence, useReducedMotion } from "framer-motion";
import matiAvatar from "../../../assets/mati_avatar.webp";
import { MotionBox, MotionImage } from "../../ui/Motion";
import { useLpTokens } from "../landing-preview/useLpTokens";
import { CoverPhone, DestacadosShell } from "./shared";
import { useCaseModal } from "./useCaseModal";
import { CASES, pad2 } from "./cases";

const PlainButton = chakra("button");
const ease = [0.22, 1, 0.36, 1];
const N = CASES.length;

/* Geometría del avatar (537×1267): el antebrazo apoya a un 26 % del alto. */
const ELBOW_Y = 0.26;
const AV_H = { base: 280, md: 380, lg: 470 };
const px = (o, f) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, `${Math.round(v * f)}px`]));

const METAL = "linear-gradient(180deg, #23272a 0%, #181b1d 55%, #121416 100%)";

/** Puerta de la taquilla: frente con rejillas, dorsal y apellido; dorso liso. */
const Door = ({ c, open, reduced }) => (
  <MotionBox
    position="absolute"
    inset={0}
    zIndex={2}
    initial={false}
    animate={{ rotateY: open ? -112 : 0 }}
    transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 17, mass: 0.8 }}
    sx={{ transformOrigin: "0% 50%", transformStyle: "preserve-3d" }}
    pointerEvents="none"
  >
    {/* Frente */}
    <Box
      position="absolute"
      inset={0}
      borderRadius="md"
      bg={METAL}
      border="1px solid"
      borderColor="whiteAlpha.200"
      overflow="hidden"
      sx={{ backfaceVisibility: "hidden" }}
    >
      {/* Franja del club */}
      <Box position="absolute" left={0} top={0} bottom={0} w="6px" bg={c.color} opacity={0.9} />
      {/* Rejillas */}
      <Flex direction="column" gap={{ base: "4px", md: "6px" }} position="absolute" top="7%" left="22%" right="22%">
        {Array.from({ length: 5 }).map((_, k) => (
          <Box key={k} h={{ base: "3px", md: "4px" }} borderRadius="full" bg="blackAlpha.700" boxShadow="0 1px 0 rgba(255,255,255,0.06)" />
        ))}
      </Flex>
      {/* Placa con dorsal */}
      <Flex
        position="absolute"
        top="24%"
        left="50%"
        transform="translateX(-50%)"
        direction="column"
        align="center"
        px={{ base: 2, md: 3 }}
        py={{ base: 1, md: 2 }}
        borderRadius="sm"
        bg="rgba(232,213,163,0.1)"
        border="1px solid"
        borderColor="rgba(232,213,163,0.35)"
      >
        <Text fontWeight="800" fontSize={{ base: "22px", md: "34px", lg: "40px" }} lineHeight="1" color="yellow">
          {c.info.number}
        </Text>
      </Flex>
      {/* Apellido vertical */}
      <Text
        position="absolute"
        bottom="8%"
        left="50%"
        fontWeight="800"
        textTransform="uppercase"
        fontSize={{ base: "15px", md: "22px", lg: "26px" }}
        letterSpacing="0.06em"
        color="whiteAlpha.800"
        whiteSpace="nowrap"
        sx={{ writingMode: "vertical-rl", transform: "translateX(-50%) rotate(180deg)" }}
      >
        {c.last}
      </Text>
      {/* Cerradura */}
      <Box position="absolute" right={{ base: "8px", md: "12px" }} top="50%" w={{ base: "6px", md: "8px" }} h={{ base: "22px", md: "32px" }} borderRadius="full" bg="linear-gradient(180deg,#5b6166,#2c3033)" boxShadow="inset 0 1px 0 rgba(255,255,255,0.25)" />
    </Box>
    {/* Dorso (se ve con la puerta abierta) */}
    <Box
      position="absolute"
      inset={0}
      borderRadius="md"
      bg="linear-gradient(90deg, #0d0f10, #1b1e20)"
      border="1px solid"
      borderColor="whiteAlpha.100"
      sx={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
    />
  </MotionBox>
);

/** Una taquilla: botón real. Hover/foco la abre; click abre el caso. */
const Locker = ({ c, index, open, onPreview, onPick, reduced }) => {
  const pointer = useRef("mouse");
  const pressing = useRef(false);
  return (
    <PlainButton
      position="relative"
      display="block"
      w="100%"
      h="100%"
      borderRadius="md"
      aria-label={`Ver el caso de ${c.info.name}`}
      aria-describedby="taquillas-detalle"
      onPointerDown={(e) => {
        pointer.current = e.pointerType;
        pressing.current = true;
      }}
      onKeyDown={() => (pointer.current = "keyboard")}
      onPointerEnter={(e) => e.pointerType === "mouse" && onPreview(index)}
      onFocus={() => !pressing.current && onPreview(index)}
      onClick={() => {
        pressing.current = false;
        // En táctil, el primer toque abre la puerta; el segundo, el caso
        const touch = pointer.current === "touch" || pointer.current === "pen";
        if (touch && !open) onPreview(index);
        else onPick(c);
      }}
      sx={{ perspective: "1400px" }}
      _focusVisible={{ outline: "3px solid", outlineColor: "yellow", outlineOffset: "4px" }}
    >
      {/* Interior */}
      <Box
        position="absolute"
        inset={0}
        borderRadius="md"
        overflow="hidden"
        bg={`radial-gradient(120% 70% at 50% 100%, ${c.color} 0%, #0B0B0B 75%)`}
        boxShadow="inset 0 12px 30px rgba(0,0,0,0.8)"
      >
        <Text
          position="absolute"
          top="3%"
          left={0}
          right={0}
          textAlign="center"
          fontWeight="800"
          fontSize={{ base: "44px", md: "84px", lg: "96px" }}
          lineHeight="1"
          whiteSpace="nowrap"
          color="transparent"
          sx={{ WebkitTextStroke: `1.5px ${c.glow}` }}
          opacity={0.5}
          aria-hidden="true"
        >
          {c.info.number}
        </Text>
        {/* Gancho */}
        <Box position="absolute" top="3%" left="50%" transform="translateX(-50%)" w="18px" h="8px" borderRadius="0 0 9px 9px" border="2px solid" borderTop="none" borderColor="whiteAlpha.400" />
        <MotionBox
          position="absolute"
          left="50%"
          bottom={0}
          h={`${86 * c.cutScale}%`}
          initial={false}
          animate={reduced ? { x: "-50%" } : { x: "-50%", y: open ? "0%" : "8%", scale: open ? 1 : 0.94 }}
          transition={{ duration: 0.6, ease }}
          sx={{ transformOrigin: "50% 100%" }}
        >
          <Image
            src={c.cutout}
            alt={c.cutoutAlt}
            h="100%"
            maxW="none"
            filter="drop-shadow(0 16px 24px rgba(0,0,0,0.6))"
            sx={{ maskImage: "linear-gradient(to bottom, #000 70%, transparent 98%)" }}
            loading="lazy"
            draggable={false}
          />
        </MotionBox>
        {/* Luz que se escapa por la rendija cuando está cerrada */}
        <Box position="absolute" top="6%" bottom="6%" right={0} w="2px" bg={c.glow} filter="blur(2px)" opacity={open ? 0 : 0.7} transition="opacity 0.3s" />
      </Box>
      <Door c={c} open={open} reduced={reduced} />
      <Text srOnly>{pad2(index + 1)}</Text>
    </PlainButton>
  );
};

/** Ficha del caso abierto: el celular con su landing y los datos. */
const Detail = ({ c, index, onOpen, reduced }) => {
  const t = useLpTokens();
  return (
    <Box id="taquillas-detalle" aria-live="polite" position="relative" minH={{ base: "250px", md: "300px", lg: "420px" }}>
      <AnimatePresence mode="wait" initial={false}>
        <MotionBox
          key={c.slug}
          display="flex"
          alignItems={{ base: "flex-start", lg: "center" }}
          gap={{ base: 5, md: 8 }}
          initial={reduced ? false : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduced ? undefined : { opacity: 0, x: -16 }}
          transition={{ duration: 0.35, ease }}
        >
          <Box flexShrink={0} w={{ base: "112px", md: "150px", lg: "190px" }} transform="rotate(-3deg)">
            <CoverPhone player={c} w="100%" filter="drop-shadow(0 24px 36px rgba(0,0,0,0.45))" />
          </Box>
          <Flex direction="column" gap={{ base: 2, md: 3 }} minW={0} pt={{ base: 2, lg: 0 }}>
            <Text fontFamily="space" fontSize="xs" letterSpacing="0.2em" color={t.accent}>
              TAQUILLA {pad2(index + 1)} / {pad2(N)}
            </Text>
            <Box>
              <Text fontWeight="bold" fontSize={{ base: "sm", md: "md" }} textTransform="uppercase" color={t.muted} lineHeight="1">
                {c.first}
              </Text>
              <Text as="h3" fontWeight="800" fontSize={{ base: "26px", md: "36px", lg: "40px" }} textTransform="uppercase" lineHeight="1" whiteSpace="nowrap">
                {c.last}
              </Text>
            </Box>
            <Text fontFamily="space" fontSize="xs" letterSpacing="0.12em" textTransform="uppercase" color={t.dim}>
              {c.info.position} · {c.info.club} · #{c.info.number}
            </Text>
            <Text alignSelf="flex-start" fontFamily="space" fontSize="11px" px={2.5} py={1} borderRadius="full" bg="green" color="beige">
              ★ {c.tag}
            </Text>
            <Flex align="center" gap={4} mt={{ base: 1, md: 3 }} wrap="wrap">
              <Button
                onClick={() => onOpen(c)}
                minH="44px"
                px={6}
                borderRadius="full"
                bg="yellow"
                color="background"
                fontFamily="space"
                fontWeight="bold"
                _hover={{ bg: "beige" }}
                _focusVisible={{ outline: "3px solid", outlineColor: t.accent, outlineOffset: "3px" }}
                aria-label={`Ver el caso de ${c.info.name}`}
              >
                Ver caso
              </Button>
              <Text fontFamily="space" fontSize="xs" color={t.dim} display={{ base: "none", md: "block" }}>
                {c.domain}
              </Text>
            </Flex>
          </Flex>
        </MotionBox>
      </AnimatePresence>
    </Box>
  );
};

/**
 * Opción E · Taquillas
 *
 * El vestuario de Sportfolio: una fila de taquillas con el dorsal y el apellido
 * de cada jugador. El avatar se asoma por encima, acodado en el techo de los
 * lockers. Pasar el mouse (o el foco) abre la puerta y aparece el jugador
 * adentro; al costado, la ficha con el celular de su landing. Click abre el
 * caso. En táctil, el primer toque abre la puerta y el segundo el caso.
 */
const OptionE = () => {
  const reduced = useReducedMotion();
  const { open, modal } = useCaseModal();
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const c = CASES[active];

  const preview = (i) => {
    setActive(i);
    setTouched(true);
  };

  const avH = px(AV_H, 1);
  const above = px(AV_H, ELBOW_Y);

  return (
    <DestacadosShell subtitle="Algunas de las landings más visitadas hoy. Abrí una taquilla para conocer al jugador." modal={modal}>
      <Grid
        mt={{ base: 6, md: 10 }}
        templateColumns={{ base: "1fr", lg: "minmax(0, 620px) 1fr" }}
        gap={{ base: 8, lg: 14 }}
        alignItems="end"
      >
        {/* Vestuario */}
        <Box position="relative" pt={above}>
          {/* Avatar asomado detrás de las taquillas */}
          <MotionImage
            key={reduced ? "av" : `av-${active}`}
            src={matiAvatar}
            alt=""
            aria-hidden="true"
            position="absolute"
            top={0}
            left={{ base: "2%", md: "4%" }}
            h={avH}
            w="auto"
            maxW="none"
            zIndex={0}
            pointerEvents="none"
            filter="drop-shadow(0 18px 30px rgba(0,0,0,0.55))"
            initial={reduced ? false : { y: 0 }}
            animate={reduced ? undefined : { y: touched ? [0, -10, 0] : 0 }}
            transition={{ duration: 0.45, ease }}
            draggable={false}
          />
          {/* Globo */}
          <Box
            position="absolute"
            top={{ base: "6px", md: "14px", lg: "24px" }}
            left={{ base: "38%", md: "30%" }}
            zIndex={1}
          >
            <AnimatePresence mode="wait" initial={false}>
              <MotionBox
                key={touched ? c.slug : "hint"}
                initial={reduced ? false : { opacity: 0, scale: 0.85, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.25, ease }}
                sx={{ transformOrigin: "0% 100%" }}
                position="relative"
                bg="beige"
                color="background"
                fontFamily="space"
                fontWeight="bold"
                fontSize={{ base: "xs", md: "sm" }}
                px={{ base: 3, md: 4 }}
                py={{ base: 1.5, md: 2.5 }}
                borderRadius="xl"
                whiteSpace="nowrap"
                boxShadow="0 10px 30px rgba(0,0,0,0.3)"
                _before={{ content: '""', position: "absolute", left: "-5px", bottom: "8px", w: "10px", h: "10px", bg: "beige", transform: "rotate(45deg)", borderRadius: "2px" }}
              >
                {touched ? `Esta es la de ${c.first}.` : "Abrí una, dale."}
              </MotionBox>
            </AnimatePresence>
          </Box>

          {/* Mueble */}
          <Box
            position="relative"
            zIndex={1}
            bg="#0f1112"
            border="1px solid"
            borderColor="whiteAlpha.200"
            borderRadius="lg"
            p={{ base: 2, md: 3 }}
            boxShadow="0 40px 80px rgba(0,0,0,0.45)"
            _before={{ content: '""', position: "absolute", left: "-1px", right: "-1px", top: "-6px", h: "10px", borderRadius: "md", bg: "linear-gradient(180deg,#2c3134,#17191b)", borderTop: "1px solid", borderColor: "whiteAlpha.300" }}
          >
            <Grid templateColumns={`repeat(${N}, 1fr)`} gap={{ base: 2, md: 3 }} h={{ base: "300px", md: "400px", lg: "460px" }}>
              {CASES.map((cs, i) => (
                <Locker key={cs.slug} c={cs} index={i} open={i === active} onPreview={preview} onPick={open} reduced={reduced} />
              ))}
            </Grid>
          </Box>
          {/* Banco */}
          <Box position="relative" mx={{ base: 3, md: 6 }} mt={{ base: 3, md: 4 }} h={{ base: "10px", md: "14px" }} borderRadius="sm" bg="linear-gradient(180deg,#6b5640,#3e3226)" boxShadow="0 10px 20px rgba(0,0,0,0.4)">
            <Box position="absolute" left="8%" top="100%" w="8px" h={{ base: "10px", md: "16px" }} bg="#2a2119" />
            <Box position="absolute" right="8%" top="100%" w="8px" h={{ base: "10px", md: "16px" }} bg="#2a2119" />
          </Box>
        </Box>

        <Detail c={c} index={active} onOpen={open} reduced={reduced} />
      </Grid>
    </DestacadosShell>
  );
};

export default OptionE;
