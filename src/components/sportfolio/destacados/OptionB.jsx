import { Box, Button, Flex, Grid, Image, Text, chakra, useColorModeValue } from "@chakra-ui/react";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, useInView, useReducedMotion } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import { useLpTokens } from "../landing-preview/useLpTokens";
import { CoverPhone, DestacadosShell } from "./shared";
import { useCaseModal } from "./useCaseModal";
import { CASES, pad2 } from "./cases";

const PlainButton = chakra("button");
const ease = [0.22, 1, 0.36, 1];
const AUTOPLAY_MS = 4000;

/**
 * Opción B · Pizarra
 *
 * A la izquierda, los apellidos en tipografía gigante como una lista de
 * convocados; a la derecha, un escenario con el color del club, el jugador
 * recortado y el celular con su landing. Pasar el mouse (o el foco) por un
 * nombre cambia el escenario; sin interacción, rota sola.
 * En mobile el escenario va arriba y los nombres funcionan como pestañas.
 */
const Stage = ({ c, onOpen, reduced }) => (
  <Box position="relative" h={{ base: "440px", md: "520px", lg: "560px" }} borderRadius="2xl" overflow="hidden" border="1px solid" borderColor="whiteAlpha.200" bg="#0B0B0B">
    <AnimatePresence initial={false}>
      <MotionBox
        key={c.slug}
        position="absolute"
        inset={0}
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={reduced ? undefined : { opacity: 0 }}
        transition={{ duration: 0.5 }}
        bg={`radial-gradient(120% 90% at 30% 100%, ${c.color} 0%, #0B0B0B 70%)`}
      >
        <Text
          position="absolute"
          left="-2%"
          top="4%"
          fontWeight="800"
          fontSize={{ base: "180px", md: "260px" }}
          lineHeight="0.8"
          color="transparent"
          sx={{ WebkitTextStroke: `2px ${c.glow}` }}
          opacity={0.35}
          aria-hidden="true"
        >
          {c.info.number}
        </Text>
        <MotionBox
          position="absolute"
          left={{ base: "4%", md: "8%" }}
          bottom={0}
          h={`${92 * c.cutScale}%`}
          initial={reduced ? false : { opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease, delay: 0.1 }}
        >
          <Image src={c.cutout} alt={c.cutoutAlt} h="100%" maxW="none" filter="drop-shadow(0 30px 40px rgba(0,0,0,0.55))" draggable={false} />
        </MotionBox>
        <MotionBox
          position="absolute"
          right={{ base: "5%", md: "7%" }}
          top={{ base: "8%", md: "9%" }}
          w={{ base: "38%", md: "34%", lg: "30%" }}
          initial={reduced ? false : { opacity: 0, y: 40, rotate: 4 }}
          animate={{ opacity: 1, y: 0, rotate: 3 }}
          transition={{ duration: 0.7, ease, delay: 0.2 }}
        >
          <CoverPhone player={c} w="100%" />
        </MotionBox>
        <Flex
          position="absolute"
          left={0}
          right={0}
          bottom={0}
          p={{ base: 4, md: 6 }}
          align="flex-end"
          justify="space-between"
          gap={4}
          bg="linear-gradient(to top, rgba(11,11,11,0.95), transparent)"
        >
          <Box>
            <Text fontFamily="space" fontSize="11px" px={2.5} py={1} borderRadius="full" bg="rgba(232,213,163,0.16)" color="yellow" display="inline-block" mb={2}>
              ★ {c.tag}
            </Text>
            <Text fontFamily="space" fontSize="sm" color="whiteAlpha.800">
              {c.domain}
            </Text>
          </Box>
          <Button
            onClick={() => onOpen(c)}
            minH="44px"
            borderRadius="full"
            bg="yellow"
            color="background"
            fontFamily="space"
            fontWeight="bold"
            _hover={{ bg: "beige" }}
            flexShrink={0}
          >
            Ver caso
          </Button>
        </Flex>
      </MotionBox>
    </AnimatePresence>
  </Box>
);

const NameRow = ({ c, index, active, onPick, tokens, stroke }) => (
  <PlainButton
    role="tab"
    aria-selected={active}
    onMouseEnter={() => onPick(index)}
    onFocus={() => onPick(index)}
    onClick={() => onPick(index)}
    display="block"
    w="100%"
    textAlign="left"
    py={{ base: 3, lg: 5 }}
    borderBottom="1px solid"
    borderColor={tokens.line}
    position="relative"
    _focusVisible={{ outline: "2px solid", outlineColor: tokens.accent, outlineOffset: "2px" }}
  >
    <Flex align="baseline" gap={{ base: 3, lg: 5 }}>
      <Text fontFamily="space" fontSize="xs" color={active ? tokens.accent : tokens.dim} w="22px" flexShrink={0}>
        {pad2(index + 1)}
      </Text>
      <Box minW={0}>
        <Text
          fontWeight="800"
          textTransform="uppercase"
          lineHeight="0.95"
          fontSize={{ base: "3xl", md: "5xl", lg: "38px", xl: "46px" }}
          color={active ? undefined : "transparent"}
          sx={{ WebkitTextStroke: active ? "0" : `1px ${stroke}` }}
          transition="color 0.3s"
          whiteSpace="nowrap"
        >
          {c.last}
        </Text>
        <Text
          mt={2}
          fontFamily="space"
          fontSize="xs"
          letterSpacing="0.18em"
          textTransform="uppercase"
          color={active ? tokens.accent : tokens.dim}
          display={{ base: active ? "block" : "none", lg: "block" }}
        >
          {c.first} · #{c.info.number} · {c.info.position} · {c.info.club}
        </Text>
      </Box>
    </Flex>
  </PlainButton>
);

const OptionB = () => {
  const reduced = useReducedMotion();
  const tokens = useLpTokens();
  const stroke = useColorModeValue("rgba(11,11,11,0.45)", "rgba(245,240,230,0.45)");
  const { open, modal } = useCaseModal();
  const [active, setActive] = useState(0);
  const [userTook, setUserTook] = useState(false);
  const wrapRef = useRef(null);
  const inView = useInView(wrapRef, { amount: 0.4 });
  const autoplay = !reduced && !userTook && inView;

  useEffect(() => {
    if (!autoplay) return undefined;
    const t = setTimeout(() => setActive((a) => (a + 1) % CASES.length), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [autoplay, active]);

  const pick = (i) => {
    setUserTook(true);
    setActive(i);
  };

  return (
    <DestacadosShell subtitle="Algunas de las landings más visitadas hoy. Pasá por cada nombre y mirá su landing." modal={modal}>
      <Grid ref={wrapRef} mt={{ base: 10, md: 14 }} templateColumns={{ base: "1fr", lg: "minmax(0, 0.9fr) minmax(0, 1.1fr)" }} gap={{ base: 6, lg: 12 }} alignItems="center">
        <Box order={{ base: 2, lg: 1 }} role="tablist" aria-label="Casos destacados">
          {CASES.map((c, i) => (
            <NameRow key={c.slug} c={c} index={i} active={i === active} onPick={pick} tokens={tokens} stroke={stroke} />
          ))}
        </Box>
        <Box order={{ base: 1, lg: 2 }} role="tabpanel" aria-label={CASES[active].info.name}>
          <Stage c={CASES[active]} onOpen={open} reduced={reduced} />
        </Box>
      </Grid>
    </DestacadosShell>
  );
};

export default OptionB;
