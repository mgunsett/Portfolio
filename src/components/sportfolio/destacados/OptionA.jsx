import { Box, Flex, Grid, Image, Text, chakra } from "@chakra-ui/react";
import { useRef } from "react";
import { useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import { CoverPhone, DestacadosShell } from "./shared";
import { useCaseModal } from "./useCaseModal";
import { CASES, pad2 } from "./cases";

const PlainButton = chakra("button");
const ease = [0.22, 1, 0.36, 1];

/**
 * Opción A · Cartas
 *
 * Cada caso es una carta de jugador: color del club, dorsal gigante en
 * contorno y el recorte real del jugador. Con mouse, la carta se inclina
 * siguiendo el puntero, el jugador "sale" del marco y asoma el celular con
 * su landing. En mobile es un carrusel con snap.
 */
const Card = ({ c, index, onOpen, reduced }) => {
  const ref = useRef(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [8, -8]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(mx, [0, 1], [-10, 10]), { stiffness: 200, damping: 20 });
  const shine = useTransform([mx, my], ([x, y]) => `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,0.18), transparent 55%)`);

  const onMove = (e) => {
    if (reduced || e.pointerType !== "mouse") return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };
  const reset = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  return (
    <MotionBox
      initial={reduced ? false : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.7, delay: reduced ? 0 : index * 0.12, ease }}
      sx={{ perspective: "1200px" }}
    >
      <PlainButton
        ref={ref}
        onClick={() => onOpen(c)}
        onPointerMove={onMove}
        onPointerLeave={reset}
        aria-label={`Ver el caso de ${c.info.name}`}
        display="block"
        w="100%"
        textAlign="left"
        role="group"
        _focusVisible={{ outline: "2px solid", outlineColor: "yellow", outlineOffset: "4px", borderRadius: "2xl" }}
      >
        <MotionBox
          position="relative"
          sx={{ aspectRatio: "3 / 4.2", transformStyle: "preserve-3d" }}
          style={reduced ? undefined : { rotateX: rx, rotateY: ry }}
        >
          {/* Fondo de la carta */}
          <Box
            position="absolute"
            inset={0}
            borderRadius="2xl"
            overflow="hidden"
            border="1px solid"
            borderColor="whiteAlpha.200"
            bg={`linear-gradient(165deg, ${c.color} 0%, #0B0B0B 78%)`}
            boxShadow="0 30px 60px rgba(0,0,0,0.45)"
            transition="border-color 0.3s"
            _groupHover={{ borderColor: "rgba(232,213,163,0.6)" }}
          >
            <Box position="absolute" inset={0} opacity={0.5} bgImage="repeating-linear-gradient(115deg, rgba(255,255,255,0.04) 0 2px, transparent 2px 14px)" />
            <Text
              position="absolute"
              top="4%"
              right="6%"
              fontWeight="800"
              fontSize={{ base: "140px", md: "170px" }}
              lineHeight="0.8"
              color="transparent"
              sx={{ WebkitTextStroke: `2px ${c.glow}` }}
              opacity={0.55}
              aria-hidden="true"
            >
              {c.info.number}
            </Text>
            <Box position="absolute" left="50%" bottom="18%" w="80%" h="45%" transform="translateX(-50%)" bg={c.glow} opacity={0.35} filter="blur(60px)" borderRadius="full" />
            <MotionBox position="absolute" inset={0} style={reduced ? undefined : { backgroundImage: shine }} pointerEvents="none" />
          </Box>

          {/* Celular que asoma en hover */}
          <Box
            position="absolute"
            right="-8%"
            bottom="16%"
            w="34%"
            opacity={0}
            transform="translate(20%, 10%) rotate(8deg)"
            transition="all 0.5s cubic-bezier(0.22,1,0.36,1)"
            _groupHover={{ opacity: 1, transform: "translate(0, 0) rotate(6deg)" }}
            display={{ base: "none", lg: "block" }}
            zIndex={2}
            aria-hidden="true"
          >
            <CoverPhone player={c} w="100%" />
          </Box>

          {/* Jugador: sale del marco en hover */}
          <Box position="absolute" inset={0} borderRadius="2xl" overflow="hidden" sx={{ "@media (hover: hover)": { overflow: "visible" } }} pointerEvents="none">
            <Image
              src={c.cutout}
              alt={c.cutoutAlt}
              position="absolute"
              left="50%"
              bottom="20%"
              h={`${84 * c.cutScale}%`}
              maxW="none"
              transform="translateX(-50%)"
              transition="transform 0.6s cubic-bezier(0.22,1,0.36,1)"
              _groupHover={reduced ? undefined : { transform: "translateX(-50%) translateY(-6%) scale(1.06)" }}
              filter="drop-shadow(0 20px 30px rgba(0,0,0,0.5))"
              sx={{ maskImage: "linear-gradient(to bottom, #000 82%, transparent 98%)" }}
              loading="lazy"
              draggable={false}
            />
          </Box>

          {/* Ficha inferior */}
          <Box position="absolute" left={0} right={0} bottom={0} p={{ base: 5, md: 6 }} borderBottomRadius="2xl" bg="linear-gradient(to top, rgba(11,11,11,0.98) 62%, transparent)" pt={{ base: 10, md: 12 }} zIndex={3}>
            <Flex align="center" justify="space-between" mb={2}>
              <Text fontFamily="space" fontSize="10px" letterSpacing="0.2em" textTransform="uppercase" color="whiteAlpha.700">
                {pad2(index + 1)} · {c.info.position} · {c.info.club}
              </Text>
            </Flex>
            <Text fontWeight="bold" fontSize={{ base: "sm", md: "md" }} textTransform="uppercase" color="whiteAlpha.800" lineHeight="1">
              {c.first}
            </Text>
            <Text fontWeight="800" fontSize={{ base: "2xl", md: "2xl", lg: "3xl", xl: "34px" }} textTransform="uppercase" color="beige" lineHeight="1" whiteSpace="nowrap">
              {c.last}
            </Text>
            <Flex mt={4} align="center" justify="space-between" gap={3}>
              <Text fontFamily="space" fontSize="11px" px={2.5} py={1} borderRadius="full" bg="rgba(232,213,163,0.14)" color="yellow" whiteSpace="nowrap">
                ★ {c.tag}
              </Text>
              <Text fontFamily="space" fontSize="xs" fontWeight="bold" color="beige" whiteSpace="nowrap" transition="transform 0.3s" _groupHover={{ transform: "translateX(4px)" }}>
                Ver caso →
              </Text>
            </Flex>
          </Box>
        </MotionBox>
      </PlainButton>
    </MotionBox>
  );
};

const OptionA = () => {
  const reduced = useReducedMotion();
  const { open, modal } = useCaseModal();

  return (
    <DestacadosShell subtitle="Algunas de las landings más visitadas hoy. Tocá una carta para ver el caso completo." modal={modal}>
      <Grid
        mt={{ base: 10, md: 16 }}
        display={{ base: "flex", md: "grid" }}
        templateColumns={{ md: "repeat(3, 1fr)" }}
        gap={{ base: 4, md: 6, lg: 8 }}
        overflowX={{ base: "auto", md: "visible" }}
        mx={{ base: -6, md: 0 }}
        px={{ base: 6, md: 0 }}
        pt={{ base: 6, md: 10 }}
        pb={4}
        sx={{ scrollSnapType: "x mandatory", scrollPaddingInlineStart: "var(--chakra-space-6)", scrollbarWidth: "none", "&::-webkit-scrollbar": { display: "none" } }}
      >
        {CASES.map((c, i) => (
          <Box key={c.slug} flex={{ base: "0 0 78%", md: "1" }} minW={0} sx={{ scrollSnapAlign: "start" }}>
            <Card c={c} index={i} onOpen={open} reduced={reduced} />
          </Box>
        ))}
      </Grid>
    </DestacadosShell>
  );
};

export default OptionA;
