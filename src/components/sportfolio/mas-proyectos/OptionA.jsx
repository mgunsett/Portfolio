import { Box, Flex, Grid, Image, Text, chakra, useBreakpointValue } from "@chakra-ui/react";
import { useRef, useState } from "react";
import { useMotionValue, useReducedMotion, useSpring, useTransform, useVelocity } from "framer-motion";
import matiBust from "../../../assets/mati_avatar3.webp";
import { MotionBox } from "../../ui/Motion";
import SectionHeader from "../../ui/SectionHeader";
import { useLpTokens } from "../landing-preview/useLpTokens";
import { useMoreProjects } from "./useMoreProjects";
import { EASE_OUT, countBy, domainOf, pad2, shirtOf } from "./constants";
import { Eyebrow, LiveCount, MasProyectosShell, PositionFilter } from "./shared";

/*
 * A · Planilla
 *
 * El catálogo como la planilla de un partido: una fila por jugador, con su
 * número, posición y club, firmada al pie por el DT (Matías). Se lee de
 * arriba abajo como un índice —la forma más rápida de barrer muchos casos—.
 * En desktop la captura de cada landing aparece flotando junto al cursor al
 * pasar por la fila (o junto a la fila, si se llega con el teclado); en
 * touch cada fila trae su miniatura.
 */

const PlainButton = chakra("button");

/** Columnas: [número | jugador | posición | club | acción] en desktop; en mobile, [miniatura | ficha | flecha]. */
const COLS = { base: "64px minmax(0,1fr) 20px", lg: "64px minmax(0,1fr) 160px 210px 104px" };

/** Tamaño de la captura flotante (16:10, como las capturas desktop). */
const PREVIEW_W = 320;
const PREVIEW_H = 200;

const ColLabels = () => {
  const t = useLpTokens();
  return (
    <Grid
      templateColumns={COLS}
      display={{ base: "none", lg: "grid" }}
      gap={4}
      px={4}
      py={3}
      aria-hidden="true"
      fontFamily="space"
      fontSize="10px"
      letterSpacing="0.22em"
      textTransform="uppercase"
      color={t.dim}
    >
      <Text>N°</Text>
      <Text>Jugador</Text>
      <Text>Posición</Text>
      <Text>Club</Text>
      <Text textAlign="right">Web</Text>
    </Grid>
  );
};

const Row = ({ player, index, onOpen, onActivate, desktop }) => {
  const t = useLpTokens();
  const { name, position, club } = player.player;
  return (
    <Box as="li" borderTop="1px solid" borderColor={t.line}>
      <PlainButton
        type="button"
        onClick={() => onOpen(player)}
        onPointerEnter={() => onActivate(index, null)}
        onFocus={(e) => onActivate(index, e.currentTarget)}
        aria-label={`Ver el caso de ${name}${position ? `, ${position}` : ""}${club ? `, ${club}` : ""}`}
        position="relative"
        display="grid"
        gridTemplateColumns={COLS}
        alignItems="center"
        gap={4}
        w="100%"
        minH={{ base: "76px", lg: "72px" }}
        px={{ base: 0, lg: 4 }}
        py={{ base: 3, lg: 2 }}
        textAlign="left"
        isolation="isolate"
        _focusVisible={{ outline: "2px solid", outlineColor: t.accent, outlineOffset: "-2px", borderRadius: "md" }}
        sx={{
          ".row-sweep": { transform: "scaleX(0)", transition: "transform 0.35s cubic-bezier(0.23, 1, 0.32, 1)" },
          ".row-name": { transition: "transform 0.35s cubic-bezier(0.23, 1, 0.32, 1)" },
          ".row-cta": { transition: "opacity 0.2s ease, transform 0.35s cubic-bezier(0.23, 1, 0.32, 1)" },
          "@media (hover: hover) and (pointer: fine)": {
            "&:hover .row-sweep": { transform: "scaleX(1)" },
            "&:hover .row-name": { transform: "translateX(10px)" },
            "&:hover .row-cta": { opacity: 1, transform: "translateX(0)" },
          },
          "&:focus-visible .row-sweep": { transform: "scaleX(1)" },
          "&:focus-visible .row-cta": { opacity: 1, transform: "translateX(0)" },
          "&:active .row-name": { transform: "translateX(10px) scale(0.98)" },
          "@media (prefers-reduced-motion: reduce)": {
            ".row-sweep, .row-name, .row-cta": { transition: "none" },
            "&:hover .row-name, &:active .row-name": { transform: "none" },
          },
        }}
      >
        <Box className="row-sweep" position="absolute" inset={0} bg={t.panel} zIndex={-1} transformOrigin="left center" aria-hidden="true" />

        {/* Número de camiseta (desktop) o miniatura (touch) */}
        {desktop ? (
          <Text fontWeight="800" fontSize={shirtOf(player) === "DT" ? "22px" : "30px"} whiteSpace="nowrap" lineHeight="1" color={t.accent} opacity={0.85} aria-hidden="true">
            {shirtOf(player)}
          </Text>
        ) : (
          <Box w="64px" sx={{ aspectRatio: "16 / 10" }} borderRadius="8px" overflow="hidden" border="1px solid" borderColor={t.line} bg="surface">
            <Image src={player.cover} alt="" w="100%" h="100%" objectFit="cover" objectPosition="top center" loading="lazy" decoding="async" draggable={false} />
          </Box>
        )}

        <Box minW={0} className="row-name">
          <Text as="h3" fontWeight="800" textTransform="uppercase" fontSize={{ base: "md", sm: "lg", lg: "2xl" }} lineHeight="1.1" noOfLines={{ base: 2, lg: 1 }}>
            {name}
          </Text>
          <Text display={{ base: "block", lg: "none" }} mt={1} fontFamily="space" fontSize="xs" color={t.muted} isTruncated>
            <Box as="span" color={t.accent} fontWeight="600">
              {shirtOf(player) === "DT" ? "DT" : `#${shirtOf(player)}`}
            </Box>
            {" · "}
            {[position, club].filter(Boolean).join(" · ")}
          </Text>
        </Box>

        <Text display={{ base: "none", lg: "block" }} fontFamily="space" fontSize="sm" color={t.muted} isTruncated>
          {position}
        </Text>
        <Text display={{ base: "none", lg: "block" }} fontFamily="space" fontSize="sm" fontWeight="600" isTruncated>
          {club}
        </Text>

        <Text
          className="row-cta"
          textAlign="right"
          fontFamily="space"
          fontSize={{ base: "md", lg: "xs" }}
          fontWeight="700"
          letterSpacing="0.12em"
          textTransform="uppercase"
          color={t.accent}
          opacity={{ base: 1, lg: 0.55 }}
          transform={{ base: "none", lg: "translateX(-6px)" }}
          aria-hidden="true"
        >
          <Box as="span" display={{ base: "none", lg: "inline" }}>
            Ver caso{" "}
          </Box>
          →
        </Text>
      </PlainButton>
    </Box>
  );
};

/**
 * Captura que flota junto al cursor. Sigue al puntero con un resorte y se
 * inclina apenas según la velocidad: decorativo, así que con movimiento
 * reducido queda quieta junto a la fila activa.
 */
const FloatingPreview = ({ players, active, x, y, reduced }) => {
  const sx = useSpring(x, { stiffness: 380, damping: 34, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 380, damping: 34, mass: 0.5 });
  const vx = useVelocity(sx);
  const tilt = useTransform(vx, [-1600, 0, 1600], [-7, 0, 7], { clamp: true });
  const current = active == null ? null : players[active];

  return (
    <MotionBox
      position="absolute"
      top={0}
      left={0}
      w={`${PREVIEW_W}px`}
      h={`${PREVIEW_H}px`}
      zIndex={5}
      pointerEvents="none"
      aria-hidden="true"
      style={{ x: reduced ? x : sx, y: reduced ? y : sy, rotate: reduced ? 0 : tilt }}
    >
      <MotionBox
        w="100%"
        h="100%"
        borderRadius="14px"
        overflow="hidden"
        bg="surface"
        border="1px solid"
        borderColor="whiteAlpha.300"
        boxShadow="0 30px 60px -12px rgba(0,0,0,0.55)"
        initial={false}
        animate={current ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.94 }}
        transition={{ duration: 0.2, ease: EASE_OUT }}
        position="relative"
      >
        {players.map((p, i) => (
          <Image
            key={p.slug}
            src={p.cover}
            alt=""
            position="absolute"
            inset={0}
            w="100%"
            h="100%"
            objectFit="cover"
            objectPosition="top center"
            opacity={i === active ? 1 : 0}
            transition="opacity 0.18s ease"
            draggable={false}
          />
        ))}
        {current && (
          <Flex position="absolute" left={2} bottom={2} align="center" gap={1.5} px={2.5} py={1} borderRadius="full" bg="rgba(11,11,11,0.78)" sx={{ backdropFilter: "blur(6px)" }}>
            <Box w="6px" h="6px" borderRadius="full" bg="#3DDC84" />
            <Text fontFamily="space" fontSize="10px" fontWeight="600" color="beige">
              {domainOf(current.url)}
            </Text>
          </Flex>
        )}
      </MotionBox>
    </MotionBox>
  );
};

/** Pie de la planilla: la firma del DT, con el avatar de Matías. */
const Signature = ({ total, season }) => {
  const t = useLpTokens();
  return (
    <Flex
      mt={{ base: 8, md: 10 }}
      pt={{ base: 6, md: 8 }}
      borderTop="2px solid"
      borderColor={t.accent}
      direction={{ base: "column", sm: "row" }}
      align={{ base: "flex-start", sm: "center" }}
      justify="space-between"
      gap={5}
    >
      <Flex align="center" gap={4}>
        <Box w="64px" h="64px" borderRadius="full" overflow="hidden" bg="green" flexShrink={0} border="2px solid" borderColor="yellow">
          <Image src={matiBust} alt="Avatar de Matías Gunsett" w="100%" h="100%" objectFit="cover" objectPosition="50% 12%" transform="scale(1.15)" transformOrigin="50% 20%" />
        </Box>
        <Box>
          <Eyebrow fontSize="10px">Director técnico</Eyebrow>
          <Text fontWeight="800" textTransform="uppercase" fontSize={{ base: "lg", md: "xl" }} lineHeight="1.15">
            Matías Gunsett
          </Text>
          <Text fontFamily="space" fontSize="sm" color={t.muted}>
            Diseñó y programó las {total}. Cada una, a medida.
          </Text>
        </Box>
      </Flex>
      <Box textAlign={{ base: "left", sm: "right" }} aria-hidden="true">
        <Text fontFamily="space" fontSize="10px" letterSpacing="0.22em" textTransform="uppercase" color={t.dim}>
          Temporada {season}
        </Text>
      </Box>
    </Flex>
  );
};

const OptionA = ({ number = "04" }) => {
  const t = useLpTokens();
  const reduced = useReducedMotion();
  const { total, visible, positions, showFilter, filter, setFilter, open, modal, all } = useMoreProjects();
  const desktop = useBreakpointValue({ base: false, lg: true }) ?? false;
  const listRef = useRef(null);
  const [active, setActive] = useState(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  if (total === 0) return null;

  const width = () => listRef.current?.offsetWidth ?? 0;
  const clampX = (v) => Math.max(0, Math.min(v, width() - PREVIEW_W));

  const onMove = (e) => {
    const r = listRef.current?.getBoundingClientRect();
    if (!r) return;
    // Arriba y a la derecha del cursor: nunca tapa la fila que se está leyendo.
    x.set(clampX(e.clientX - r.left + 20));
    y.set(e.clientY - r.top - PREVIEW_H - 36);
  };

  /** Con el teclado no hay cursor: la captura se apoya arriba de la fila enfocada. */
  const onActivate = (i, rowEl) => {
    setActive(i);
    if (rowEl && listRef.current) {
      x.set(clampX(width() * 0.36));
      y.set(rowEl.offsetTop - PREVIEW_H - 12);
    }
  };

  return (
    <MasProyectosShell modal={modal}>
      <Flex direction={{ base: "column", md: "row" }} align={{ base: "flex-start", md: "flex-end" }} justify="space-between" gap={6} mb={{ base: 8, md: 10 }}>
        <SectionHeader number={number} title="Más proyectos" subtitle="El resto de las webs entregadas, en una planilla. Tocá cualquiera para verla por dentro." />
        <Flex align="baseline" gap={3} flexShrink={0}>
          <Text fontWeight="800" fontSize={{ base: "56px", md: "80px" }} lineHeight="0.85" color={t.accent}>
            {pad2(total)}
          </Text>
          <Text fontFamily="space" fontSize="xs" letterSpacing="0.2em" textTransform="uppercase" color={t.muted} lineHeight="1.4">
            casos
            <br />
            entregados
          </Text>
        </Flex>
      </Flex>

      {showFilter && (
        <PositionFilter
          positions={positions}
          value={filter}
          onChange={setFilter}
          counts={{ total, by: countBy(all) }}
          mb={4}
        />
      )}
      <LiveCount n={visible.length} filter={filter} />

      <Box borderTop="2px solid" borderColor={t.accent}>
        <ColLabels />
        <Box
          ref={listRef}
          position="relative"
          onPointerMove={desktop ? onMove : undefined}
          onPointerLeave={() => setActive(null)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setActive(null);
          }}
        >
          <Box as="ol" listStyleType="none" borderBottom="1px solid" borderColor={t.line}>
            {visible.map((p, i) => (
              <Row key={p.slug} player={p} index={i} onOpen={open} onActivate={onActivate} desktop={desktop} />
            ))}
          </Box>
          {desktop && <FloatingPreview players={visible} active={active} x={x} y={y} reduced={reduced} />}
        </Box>
      </Box>

      <Signature total={total} season={all[0]?.year} />
    </MasProyectosShell>
  );
};

export default OptionA;
