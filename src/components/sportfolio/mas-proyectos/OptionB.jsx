import { Box, Flex, Image, Text, chakra, useBreakpointValue } from "@chakra-ui/react";
import { useCallback, useRef, useState } from "react";
import { useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import SectionHeader from "../../ui/SectionHeader";
import { useLpTokens } from "../landing-preview/useLpTokens";
import { useMoreProjects } from "./useMoreProjects";
import { countBy, domainOf, pad2 } from "./constants";
import { Eyebrow, LiveCount, MasProyectosShell, PositionFilter } from "./shared";

/*
 * B · Mural (animación de scroll)
 *
 * Todas las webs colgadas en una pared, como ventanas de navegador. Al bajar,
 * las columnas se desplazan a distinta velocidad (parallax) y el panel de la
 * izquierda —que queda fijo mientras pasa el mural— cuenta por qué caso vas:
 * la sensación de volumen es literal, el visitante recorre la pared entera.
 * No hay pin de sección (Destacados y Desarrollo ya lo usan): la página
 * scrollea normal y lo que se mueve es la pared.
 *
 * Con prefers-reduced-motion las columnas quedan quietas y el contador
 * muestra el total.
 */

const PlainButton = chakra("button");

/** Desplazamiento vertical de cada columna durante el recorrido (px). */
const DRIFT = {
  2: [
    [40, -40],
    [140, -140],
  ],
  3: [
    [30, -60],
    [160, -160],
    [60, -100],
  ],
};

/**
 * Reparte los casos en columnas por tramos contiguos (1-7 | 8-13): así el
 * orden del teclado (columna por columna) coincide con la numeración.
 */
const toColumns = (list, n) => {
  const size = Math.ceil(list.length / n);
  return Array.from({ length: n }, (_, c) => list.slice(c * size, (c + 1) * size).map((p, k) => ({ p, i: c * size + k }))).filter(
    (col) => col.length > 0,
  );
};

/** Una web colgada: barra de navegador con el dominio, captura y pie con la ficha. */
const Tile = ({ player, index, onOpen }) => {
  const t = useLpTokens();
  const { name, position, club } = player.player;
  return (
    <PlainButton
      type="button"
      onClick={() => onOpen(player)}
      aria-label={`Ver el caso de ${name}`}
      display="block"
      w="100%"
      textAlign="left"
      borderRadius="14px"
      overflow="hidden"
      bg="surface"
      border="1px solid"
      borderColor="whiteAlpha.200"
      boxShadow="0 24px 50px -20px rgba(0,0,0,0.6)"
      _focusVisible={{ outline: "2px solid", outlineColor: t.accent, outlineOffset: "3px" }}
      sx={{
        ".tile-img": { transition: "transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)" },
        ".tile-cta": { transition: "opacity 0.2s ease, transform 0.3s cubic-bezier(0.23, 1, 0.32, 1)" },
        transition: "border-color 0.2s ease, transform 0.16s ease-out",
        "@media (hover: hover) and (pointer: fine)": {
          "&:hover": { borderColor: "var(--chakra-colors-green)" },
          "&:hover .tile-img": { transform: "scale(1.05)" },
          "&:hover .tile-cta": { opacity: 1, transform: "translateX(0)" },
        },
        "&:focus-visible .tile-cta": { opacity: 1, transform: "translateX(0)" },
        "&:active": { transform: "scale(0.98)" },
        "@media (prefers-reduced-motion: reduce)": {
          ".tile-img, .tile-cta": { transition: "none" },
          "&:hover .tile-img": { transform: "none" },
        },
      }}
    >
      {/* Barra del navegador */}
      <Flex align="center" gap={{ base: 1.5, md: 2 }} px={{ base: 2.5, md: 3 }} h={{ base: "22px", md: "28px" }} bg="#1a1a1a" borderBottom="1px solid" borderColor="whiteAlpha.100" aria-hidden="true">
        <Flex gap="4px" flexShrink={0}>
          {[0, 1, 2].map((d) => (
            <Box key={d} w={{ base: "5px", md: "7px" }} h={{ base: "5px", md: "7px" }} borderRadius="full" bg="whiteAlpha.300" />
          ))}
        </Flex>
        <Text flex="1" minW={0} fontFamily="space" fontSize={{ base: "8px", md: "10px" }} color="whiteAlpha.700" noOfLines={1} textAlign="center" pr={{ base: 2, md: 6 }}>
          {domainOf(player.url)}
        </Text>
      </Flex>

      <Box position="relative" overflow="hidden" sx={{ aspectRatio: "16 / 10" }}>
        <Image
          className="tile-img"
          src={player.cover}
          alt={`Captura de la landing de ${name}`}
          w="100%"
          h="100%"
          objectFit="cover"
          objectPosition="top center"
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      </Box>

      <Flex align="flex-end" justify="space-between" gap={2} px={{ base: 2.5, md: 4 }} py={{ base: 2.5, md: 3.5 }} color="beige">
        <Box minW={0}>
          <Text fontFamily="space" fontSize={{ base: "9px", md: "10px" }} letterSpacing="0.16em" textTransform="uppercase" color="yellow" noOfLines={1}>
            {pad2(index + 1)} · {[position, club].filter(Boolean).join(" · ")}
          </Text>
          <Text as="h3" mt={1} fontWeight="800" textTransform="uppercase" fontSize={{ base: "sm", md: "lg" }} lineHeight="1.1" noOfLines={2}>
            {name}
          </Text>
        </Box>
        <Text
          className="tile-cta"
          display={{ base: "none", md: "block" }}
          flexShrink={0}
          fontFamily="space"
          fontSize="11px"
          fontWeight="700"
          letterSpacing="0.12em"
          textTransform="uppercase"
          color="yellow"
          opacity={0.5}
          transform="translateX(-4px)"
          aria-hidden="true"
        >
          Ver →
        </Text>
      </Flex>
    </PlainButton>
  );
};

const Column = ({ items, drift, progress, onOpen, offset, onSeen }) => {
  const y = useTransform(progress, [0, 1], drift);
  return (
    <MotionBox flex="1" minW={0} display="flex" flexDirection="column" gap={{ base: 3, md: 6 }} pt={offset} style={{ y }}>
      {items.map(({ p, i }) => (
        <MotionBox key={p.slug} onViewportEnter={() => onSeen(p.slug)} viewport={{ amount: 0.6 }}>
          <Tile player={p} index={i} onOpen={onOpen} />
        </MotionBox>
      ))}
    </MotionBox>
  );
};

/** Contador del recorrido: "07 / 13", con el 07 que sube mientras pasan las webs. */
const Tally = ({ current, total }) => {
  const t = useLpTokens();
  return (
    <Box aria-hidden="true">
      <Flex align="flex-end" gap={3}>
        <Box position="relative" h={{ base: "56px", lg: "104px" }} overflow="hidden" flexShrink={0}>
          {/* Cada número entra desde abajo: el cambio se lee como avance, no como parpadeo */}
          <MotionBox
            key={current}
            initial={{ y: "60%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
          >
            <Text fontWeight="800" fontSize={{ base: "56px", lg: "104px" }} lineHeight="1" whiteSpace="nowrap" color={t.accent} sx={{ fontVariantNumeric: "tabular-nums" }}>
              {pad2(current)}
            </Text>
          </MotionBox>
        </Box>
        <Text fontWeight="800" fontSize={{ base: "xl", lg: "3xl" }} lineHeight="1" pb={{ base: 2, lg: 3 }} whiteSpace="nowrap" color={t.muted}>
          / {pad2(total)}
        </Text>
      </Flex>
    </Box>
  );
};

const OptionB = ({ number = "04" }) => {
  const t = useLpTokens();
  const reduced = useReducedMotion();
  const { total, all, visible, positions, showFilter, filter, setFilter, open, modal } = useMoreProjects();
  const nCols = useBreakpointValue({ base: 2, md: 3, lg: 2, xl: 2 }) ?? 2;
  const wallRef = useRef(null);

  // El recorrido arranca cuando la pared asoma abajo y termina cuando su final sale arriba.
  const { scrollYProgress } = useScroll({ target: wallRef, offset: ["start end", "end start"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.4 });
  // "Ya viste X de N": cuenta las webs que efectivamente pasaron por la pantalla.
  const [seen, setSeen] = useState(() => new Set());
  const markSeen = useCallback((slug) => setSeen((prev) => (prev.has(slug) ? prev : new Set(prev).add(slug))), []);

  if (total === 0) return null;

  const cols = toColumns(visible, Math.min(nCols, Math.max(1, visible.length)));
  const drift = DRIFT[cols.length] ?? cols.map(() => [0, 0]);
  const shown = reduced ? visible.length : visible.filter((p) => seen.has(p.slug)).length;

  return (
    <MasProyectosShell modal={modal}>
      <Flex direction={{ base: "column", lg: "row" }} gap={{ base: 10, lg: 16 }} align="flex-start">
        {/* Panel: queda fijo mientras pasa el mural (desktop) */}
        <Box w={{ base: "100%", lg: "340px" }} flexShrink={0} position={{ base: "static", lg: "sticky" }} top={{ lg: "120px" }}>
          <SectionHeader number={number} title="Más proyectos" subtitle="Todas las webs hechas para LED Sports, colgadas en la pared. Bajá para recorrerla y tocá la que quieras ver por dentro." />

          <Box mt={{ base: 8, lg: 12 }}>
            <Eyebrow mb={2}>{reduced ? "Casos entregados" : "Ya viste"}</Eyebrow>
            <Tally current={shown} total={visible.length} />
            {/* Barra de avance del recorrido */}
            {!reduced && (
              <Box mt={4} h="2px" bg={t.line} position="relative" overflow="hidden" maxW="240px" aria-hidden="true">
                <MotionBox position="absolute" inset={0} bg={t.accent} style={{ scaleX: progress, transformOrigin: "left" }} />
              </Box>
            )}
          </Box>

          {showFilter && (
            <Box mt={{ base: 8, lg: 10 }}>
              <Eyebrow mb={1}>Filtrar por posición</Eyebrow>
              <PositionFilter
                positions={positions}
                value={filter}
                onChange={setFilter}
                counts={{ total, by: countBy(all) }}
                flexWrap={{ base: "nowrap", lg: "wrap" }}
              />
            </Box>
          )}
          <LiveCount n={visible.length} filter={filter} />
        </Box>

        {/* Mural */}
        <Box
          ref={wallRef}
          flex="1"
          w="100%"
          minW={0}
          display="flex"
          gap={{ base: 3, md: 6 }}
          // Holgura para el desplazamiento de las columnas: que no se monten sobre el panel ni sobre la sección siguiente
          py={{ base: 4, lg: 20 }}
        >
          {cols.map((items, c) => (
            <Column
              key={`${filter}-${c}`}
              items={items}
              drift={reduced ? [0, 0] : drift[c]}
              progress={progress}
              onOpen={open}
              onSeen={markSeen}
              offset={c % 2 === 1 ? { base: 10, md: 16 } : 0}
            />
          ))}
        </Box>
      </Flex>
    </MasProyectosShell>
  );
};

export default OptionB;
