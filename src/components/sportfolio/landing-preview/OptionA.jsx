import { Box, Button, Flex, Grid, Image, Text, chakra } from "@chakra-ui/react";
import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import SectionShell from "./SectionShell";
import { moduleById } from "./modules";
import { useLpTokens } from "./useLpTokens";


const PlainButton = chakra("button");

/**
 * Opción A · Recorrido
 *
 * Las capturas reales de la landing de Ronaldo Martínez se arman como una
 * mesa de trabajo y la sección se recorre como una visita guiada: cada
 * pestaña hace zoom sobre ese módulo y apaga el resto con un spotlight.
 * Arranca sola (autoplay) cuando entra en pantalla y se detiene apenas el
 * usuario toma el control.
 *
 * Cajas en px de un lienzo de 1600 × 1000 (se pasan a fracciones).
 */
const CANVAS = { w: 1600, h: 1000 };
const STOPS = [
  { id: "portada", px: [40, 40, 960, 600] },
  { id: "estadisticas", px: [1040, 40, 520, 234] },
  { id: "videos", px: [1040, 300, 520, 205] },
  { id: "clubes", px: [40, 680, 500, 279] },
  { id: "galeria", px: [580, 680, 620, 264] },
  { id: "mobile", px: [1300, 545, 200, 433], phone: true },
].map((s) => {
  const m = moduleById(s.id);
  const [px, py, pw, ph] = s.px;
  const box = { x: px / CANVAS.w, y: py / CANVAS.h, w: pw / CANVAS.w, h: ph / CANVAS.h };
  const scale = Math.min(0.84 / box.w, 0.84 / box.h);
  return { ...s, ...m, box, scale, cx: box.x + box.w / 2, cy: box.y + box.h / 2 };
});

const EXTRAS = ["Prensa", "Contacto directo", "Dominio propio", "Resultados actualizados"];
const AUTOPLAY_MS = 4200;
const ease = [0.22, 1, 0.36, 1];

/** Transform del escenario: lleva el centro de la región al centro y escala. */
const stageTransform = (stop) =>
  stop
    ? { x: `${-stop.scale * (stop.cx - 0.5) * 100}%`, y: `${-stop.scale * (stop.cy - 0.5) * 100}%`, scale: stop.scale }
    : { x: "0%", y: "0%", scale: 1 };

const pct = (n) => `${n * 100}%`;

const Stage = ({ active, onPick, reduced }) => {
  const stop = active >= 0 ? STOPS[active] : null;
  const duration = reduced ? 0 : 0.9;

  return (
    <Box
      id="lp-a-stage"
      role="tabpanel"
      aria-label={stop ? `${stop.label}: ${stop.title}` : "Vista general de la landing"}
      position="relative"
      w="100%"
      sx={{ aspectRatio: `${CANVAS.w} / ${CANVAS.h}` }}
      borderRadius={{ base: "xl", md: "2xl" }}
      bg="surface"
      border="1px solid"
      borderColor="whiteAlpha.200"
      overflow="hidden"
      boxShadow="0 30px 80px rgba(0,0,0,0.45)"
    >
      {/* Trama de fondo: le da "mesa de trabajo" al escenario */}
      <Box
        position="absolute"
        inset={0}
        opacity={0.5}
        bgImage="radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)"
        bgSize="18px 18px"
        pointerEvents="none"
      />
      <Box
        position="absolute"
        top="50%"
        left="50%"
        transform="translate(-50%, -50%)"
        w="60%"
        h="70%"
        bg="green"
        opacity={0.35}
        filter="blur(90px)"
        borderRadius="full"
        pointerEvents="none"
      />

      {/* Capa que se mueve: imagen + spotlights viajan juntos */}
      <MotionBox
        position="absolute"
        inset="2%"
        initial={false}
        animate={stageTransform(stop)}
        transition={{ duration, ease }}
        style={{ transformOrigin: "50% 50%" }}
      >
        {STOPS.map((s) => (
          <Box
            key={s.id}
            position="absolute"
            left={pct(s.box.x)}
            top={pct(s.box.y)}
            w={pct(s.box.w)}
            h={pct(s.box.h)}
            borderRadius={s.phone ? "14% / 6.5%" : "6px"}
            overflow="hidden"
            border={s.phone ? "3px solid" : "1px solid"}
            borderColor={s.phone ? "green" : "whiteAlpha.200"}
            boxShadow="0 18px 40px rgba(0,0,0,0.55)"
            bg="#050B14"
          >
            <Image src={s.img} alt={s.alt} w="100%" h="100%" objectFit="cover" objectPosition="top" draggable={false} loading="lazy" />
          </Box>
        ))}
        {STOPS.map((s, i) => (
          <MotionBox
            key={s.id}
            position="absolute"
            left={pct(s.box.x)}
            top={pct(s.box.y)}
            w={pct(s.box.w)}
            h={pct(s.box.h)}
            borderRadius="md"
            pointerEvents="none"
            initial={false}
            animate={{ opacity: active === i ? 1 : 0 }}
            transition={{ duration: reduced ? 0 : 0.5, delay: active === i && !reduced ? 0.25 : 0 }}
            style={{
              boxShadow: "0 0 0 300vmax rgba(6,8,10,0.72)",
              outline: `${1.5 / s.scale}px solid #E8D5A3`,
            }}
          />
        ))}
      </MotionBox>

      {/* Hotspots numerados en la vista general (atajo de mouse/touch; el teclado usa las pestañas) */}
      <Box position="absolute" inset="2%" pointerEvents="none" aria-hidden="true">
        {STOPS.map((s, i) => (
          <MotionBox
            key={s.id}
            as="button"
            tabIndex={-1}
            onClick={() => onPick(i)}
            position="absolute"
            left={pct(s.cx)}
            top={pct(s.cy)}
            w="44px"
            h="44px"
            ml="-22px"
            mt="-22px"
            display="grid"
            placeItems="center"
            cursor="pointer"
            initial={false}
            animate={{ opacity: stop ? 0 : 1, scale: stop ? 0.6 : 1 }}
            transition={{ duration: reduced ? 0 : 0.35 }}
            style={{ pointerEvents: stop ? "none" : "auto" }}
          >
            {!reduced && !stop && (
              <MotionBox
                position="absolute"
                w="30px"
                h="30px"
                borderRadius="full"
                border="1px solid"
                borderColor="yellow"
                animate={{ scale: [1, 1.7], opacity: [0.7, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.25 }}
              />
            )}
            <Flex
              w={{ base: "24px", md: "30px" }}
              h={{ base: "24px", md: "30px" }}
              borderRadius="full"
              bg="yellow"
              color="background"
              align="center"
              justify="center"
              fontFamily="space"
              fontWeight="bold"
              fontSize={{ base: "11px", md: "xs" }}
              boxShadow="0 0 0 4px rgba(11,11,11,0.6)"
            >
              {i + 1}
            </Flex>
          </MotionBox>
        ))}
      </Box>

      {/* Rótulo del escenario (en mobile, solo cuando hay zoom: en la vista general taparía un hotspot) */}
      <Flex
        display={{ base: stop ? "flex" : "none", md: "flex" }}
        position="absolute"
        left={{ base: 3, md: 5 }}
        bottom={{ base: 3, md: 5 }}
        align="center"
        gap={2}
        px={3}
        py={1.5}
        borderRadius="full"
        bg="rgba(11,11,11,0.8)"
        border="1px solid"
        borderColor="whiteAlpha.200"
        color="beige"
        fontFamily="space"
        fontSize={{ base: "10px", md: "xs" }}
        letterSpacing="0.15em"
        textTransform="uppercase"
        aria-hidden="true"
      >
        <Box w="6px" h="6px" borderRadius="full" bg="yellow" />
        {stop ? `${String(active + 1).padStart(2, "0")} / 0${STOPS.length} · ${stop.label}` : "Vista general"}
      </Flex>

      {stop && (
        <Button
          position="absolute"
          right={{ base: 2, md: 4 }}
          top={{ base: 2, md: 4 }}
          size="sm"
          minH="36px"
          borderRadius="full"
          bg="rgba(11,11,11,0.8)"
          color="beige"
          border="1px solid"
          borderColor="whiteAlpha.300"
          fontFamily="space"
          fontWeight="medium"
          fontSize="xs"
          _hover={{ bg: "whiteAlpha.200" }}
          onClick={() => onPick(-1)}
        >
          Ver todo
        </Button>
      )}
    </Box>
  );
};

const TabItem = ({ stop, index, selected, onSelect, onKeyDown, progressKey, autoplay, tokens, reduced, tabRef }) => (
  <PlainButton
    ref={tabRef}
    role="tab"
    id={`lp-a-tab-${stop.id}`}
    aria-selected={selected}
    aria-controls="lp-a-stage"
    tabIndex={selected || (index === 0 && !selected && progressKey === -1) ? 0 : -1}
    onClick={() => onSelect(index)}
    onKeyDown={onKeyDown}
    position="relative"
    w="100%"
    textAlign="left"
    py={{ base: 3.5, md: 4 }}
    pl={{ base: 4, md: 5 }}
    pr={4}
    minH="44px"
    borderLeft="2px solid"
    borderColor={selected ? tokens.accent : tokens.line}
    bg={selected ? tokens.panel : "transparent"}
    transition="background 0.25s, border-color 0.25s"
    _hover={{ bg: tokens.panel }}
    _focusVisible={{ outline: "2px solid", outlineColor: tokens.accent, outlineOffset: "2px" }}
  >
    <Flex align="baseline" gap={3}>
      <Text fontFamily="space" fontSize="xs" color={selected ? tokens.accent : tokens.dim} letterSpacing="0.1em">
        {String(index + 1).padStart(2, "0")}
      </Text>
      <Text
        fontWeight="bold"
        textTransform="uppercase"
        letterSpacing="wide"
        fontSize={{ base: "sm", md: "md" }}
        opacity={selected ? 1 : 0.75}
      >
        {stop.label}
      </Text>
    </Flex>
    {selected && (
      <MotionBox
        initial={reduced ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        pl={{ base: 7, md: 8 }}
        mt={2}
      >
        <Text fontWeight="semibold" fontSize="sm" color={tokens.accent} mb={1}>
          {stop.title}
        </Text>
        <Text fontFamily="space" fontSize="sm" color={tokens.muted} lineHeight="1.55">
          {stop.text}
        </Text>
      </MotionBox>
    )}
    {selected && autoplay && (
      <MotionBox
        key={progressKey}
        position="absolute"
        left="-2px"
        top={0}
        w="2px"
        h="100%"
        bg="beige"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: AUTOPLAY_MS / 1000, ease: "linear" }}
        style={{ transformOrigin: "top" }}
      />
    )}
  </PlainButton>
);

const OptionA = () => {
  const reduced = useReducedMotion();
  const tokens = useLpTokens();
  const [active, setActive] = useState(-1);
  const [userTook, setUserTook] = useState(false);
  const wrapRef = useRef(null);
  const tabRefs = useRef([]);
  const inView = useInView(wrapRef, { amount: 0.45 });
  const autoplay = !reduced && !userTook && inView;

  // Autoplay: vista general → 1 → 2 … → 5 → vista general, hasta que el usuario toque algo.
  useEffect(() => {
    if (!autoplay) return undefined;
    const t = setTimeout(
      () => setActive((a) => (a + 1 >= STOPS.length ? -1 : a + 1)),
      active === -1 ? 1800 : AUTOPLAY_MS
    );
    return () => clearTimeout(t);
  }, [autoplay, active]);

  const pick = (i) => {
    setUserTook(true);
    setActive(i);
  };

  const onKeyDown = (e) => {
    const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    let next = null;
    if (keys[e.key]) next = (Math.max(active, 0) + keys[e.key] + STOPS.length) % STOPS.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = STOPS.length - 1;
    if (next === null) return;
    e.preventDefault();
    pick(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <SectionShell subtitle="Así es la landing de Ronaldo Martínez: todo lo que un club, un ojeador o un representante necesita ver, en una sola página. Recorrela módulo por módulo.">
      <Grid
        ref={wrapRef}
        mt={{ base: 10, md: 16 }}
        templateColumns={{ base: "1fr", lg: "minmax(0, 1fr) 340px" }}
        gap={{ base: 6, lg: 12 }}
        alignItems="center"
      >
        <MotionBox
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <Stage active={active} onPick={pick} reduced={reduced} />
        </MotionBox>

        <Box>
          <Text
            fontFamily="space"
            fontSize="xs"
            letterSpacing="0.2em"
            textTransform="uppercase"
            color={tokens.dim}
            mb={3}
            display={{ base: "none", lg: "block" }}
          >
            Recorrido · 6 paradas
          </Text>
          <Box role="tablist" aria-label="Módulos de la landing" aria-orientation="vertical">
            {STOPS.map((s, i) => (
              <TabItem
                key={s.id}
                stop={s}
                index={i}
                selected={active === i}
                onSelect={pick}
                onKeyDown={onKeyDown}
                progressKey={active}
                autoplay={autoplay}
                tokens={tokens}
                reduced={reduced}
                tabRef={(el) => (tabRefs.current[i] = el)}
              />
            ))}
          </Box>

          <Box mt={6}>
            <Text fontFamily="space" fontSize="xs" letterSpacing="0.2em" textTransform="uppercase" color={tokens.dim} mb={3}>
              Y además
            </Text>
            <Flex wrap="wrap" gap={2}>
              {EXTRAS.map((x) => (
                <Text
                  key={x}
                  fontFamily="space"
                  fontSize="xs"
                  px={3}
                  py={1.5}
                  borderRadius="full"
                  border="1px solid"
                  borderColor={tokens.line}
                  color={tokens.muted}
                >
                  {x}
                </Text>
              ))}
            </Flex>
          </Box>
        </Box>
      </Grid>
    </SectionShell>
  );
};

export default OptionA;
