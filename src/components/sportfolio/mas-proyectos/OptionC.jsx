import { Box, Flex, Grid, Image, Text, chakra, useColorModeValue } from "@chakra-ui/react";
import { useState } from "react";
import { useReducedMotion } from "framer-motion";
import matiBust from "../../../assets/mati_avatar3.webp";
import { MotionBox } from "../../ui/Motion";
import SectionHeader from "../../ui/SectionHeader";
import { useLpTokens } from "../landing-preview/useLpTokens";
import { useMoreProjects } from "./useMoreProjects";
import { ALL, EASE_OUT, countBy, pad2, shirtOf } from "./constants";
import { Eyebrow, LiveCount, MasProyectosShell, PositionFilter } from "./shared";

/*
 * C · Álbum
 *
 * El catálogo como un álbum de figuritas: cada web entregada es una figurita
 * pegada —captura, número de camiseta, nombre y club— y la primera, la
 * "brillante", es la de Matías: el que las hizo todas. El contador se lee
 * como el del álbum ("13 de 13, completo") y el filtro como sus páginas.
 * Las figuritas se pegan al entrar en pantalla, en cascada; al pasar el
 * cursor se levantan apenas, como si se despegaran.
 *
 * En mobile se ven las primeras y el resto se despliega con "Ver todas",
 * para que el catálogo no se coma la página. Con movimiento reducido
 * aparecen sin desplazamiento ni rotación.
 */

const PlainButton = chakra("button");

/** Cuántas figuritas se ven en mobile antes de "Ver todas". */
const MOBILE_FIRST = 5;

/** Inclinación con la que queda "pegada" cada figurita: alterna para que no parezca una grilla de sistema. */
const tiltOf = (i) => [-1.2, 0.8, -0.5, 1.1, -0.9][i % 5];

/** Papel de la figurita: blanco cálido sobre fondo oscuro; en claro, papel con borde. */
const usePaper = () => ({
  bg: "beige",
  ink: "background",
  edge: useColorModeValue("blackAlpha.300", "transparent"),
  shadow: useColorModeValue("0 10px 24px -12px rgba(0,0,0,0.35)", "0 18px 40px -18px rgba(0,0,0,0.8)"),
});

/** Entrada al aparecer: se "pega" con un leve giro. */
const stick = (i, reduced) => ({
  initial: reduced ? { opacity: 0 } : { opacity: 0, y: 14, rotate: tiltOf(i) * 3, scale: 0.96 },
  whileInView: reduced ? { opacity: 1 } : { opacity: 1, y: 0, rotate: tiltOf(i), scale: 1 },
  viewport: { once: true, amount: 0.3 },
  transition: { duration: 0.45, ease: EASE_OUT, delay: Math.min(i, 8) * 0.04 },
});

/** Nombre de figurita: el nombre chico arriba y el apellido grande, para que entren los largos sin cortarse. */
const StickerName = ({ name }) => {
  const [first, ...rest] = name.split(" ");
  const last = rest.length ? rest.join(" ") : first;
  // Los apellidos largos (Fydriszewski, Dibenedetto) bajan de cuerpo en vez de cortarse.
  const long = last.length >= 11;
  return (
    <Text as="h3" mt={0.5} textTransform="uppercase" lineHeight="1.05">
      <Box as="span" display="block" fontFamily="space" fontWeight="600" fontSize={{ base: "10px", md: "xs" }} letterSpacing="0.06em">
        {rest.length ? first : ""}
      </Box>
      <Box as="span" display="block" fontWeight="800" fontSize={long ? { base: "10px", md: "12px" } : { base: "13px", md: "md" }} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
        {last}
      </Box>
    </Text>
  );
};

const Sticker = ({ player, index, onOpen, reduced, hiddenOnMobile }) => {
  const t = useLpTokens();
  const paper = usePaper();
  const { name, position, club } = player.player;
  const shirt = shirtOf(player);

  return (
    <MotionBox
      as="li"
      listStyleType="none"
      display={hiddenOnMobile ? { base: "none", md: "block" } : "block"}
      {...stick(index + 1, reduced)}
      whileHover={reduced ? undefined : { y: -6, rotate: 0, transition: { type: "spring", duration: 0.35, bounce: 0.2 } }}
    >
      <PlainButton
        type="button"
        onClick={() => onOpen(player)}
        aria-label={`Ver el caso de ${name}`}
        display="block"
        w="100%"
        textAlign="left"
        p={{ base: "6px", md: "8px" }}
        borderRadius="12px"
        bg={paper.bg}
        color={paper.ink}
        border="1px solid"
        borderColor={paper.edge}
        boxShadow={paper.shadow}
        _focusVisible={{ outline: "3px solid", outlineColor: t.accent, outlineOffset: "3px" }}
        sx={{
          transition: "box-shadow 0.25s ease, transform 0.16s ease-out",
          "&:active": { transform: "scale(0.97)" },
          ".st-img": { transition: "transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)" },
          "@media (hover: hover) and (pointer: fine)": {
            "&:hover": { boxShadow: "0 26px 50px -18px rgba(0,0,0,0.75)" },
            "&:hover .st-img": { transform: "scale(1.05)" },
          },
          "@media (prefers-reduced-motion: reduce)": { ".st-img": { transition: "none" }, "&:hover .st-img": { transform: "none" } },
        }}
      >
        <Box position="relative" borderRadius="7px" overflow="hidden" bg="surface" sx={{ aspectRatio: "4 / 3" }}>
          <Image
            className="st-img"
            src={player.cover}
            alt={`Captura de la landing de ${name}`}
            w="100%"
            h="100%"
            objectFit="cover"
            objectPosition="30% top"
            loading="lazy"
            decoding="async"
            draggable={false}
          />
          {/* Número de camiseta, como el escudito de la figurita */}
          <Flex
            position="absolute"
            top="6px"
            left="6px"
            minW={{ base: "28px", md: "34px" }}
            h={{ base: "28px", md: "34px" }}
            px={1}
            align="center"
            justify="center"
            borderRadius="full"
            bg="green"
            color="beige"
            fontWeight="800"
            fontSize={{ base: "xs", md: "sm" }}
            border="2px solid"
            borderColor="beige"
            aria-hidden="true"
          >
            {shirt}
          </Flex>
        </Box>

        <Box px={{ base: 1, md: 1.5 }} pt={{ base: 2, md: 2.5 }} pb={{ base: 1, md: 1.5 }}>
          <Flex justify="space-between" align="center" gap={2}>
            <Text fontFamily="space" fontSize={{ base: "9px", md: "10px" }} fontWeight="700" letterSpacing="0.14em" textTransform="uppercase" color="green" noOfLines={1}>
              {position}
            </Text>
            <Text fontFamily="space" fontSize={{ base: "9px", md: "10px" }} fontWeight="600" color="blackAlpha.700" flexShrink={0} aria-hidden="true">
              N° {pad2(index + 1)}
            </Text>
          </Flex>
          <StickerName name={name} />
          <Text fontFamily="space" fontSize={{ base: "10px", md: "xs" }} color="blackAlpha.800" noOfLines={1}>
            {club}
          </Text>
        </Box>
      </PlainButton>
    </MotionBox>
  );
};

/**
 * La brillante: Matías, el que las hizo. Lámina tornasolada (verde → amarillo
 * de marca) con un reflejo que cruza al pasar el cursor. No abre nada: es la
 * firma del álbum, así que no es un botón.
 */
const ShinySticker = ({ total, reduced }) => (
  <MotionBox as="li" listStyleType="none" {...stick(0, reduced)}>
    <Box
      position="relative"
      p={{ base: "6px", md: "8px" }}
      borderRadius="12px"
      bg="yellow"
      overflow="hidden"
      boxShadow="0 18px 40px -18px rgba(0,0,0,0.8)"
      h="100%"
      sx={{
        "@media (hover: hover) and (pointer: fine)": {
          "&:hover .st-glare": { transform: "translateX(120%) skewX(-20deg)" },
        },
      }}
    >
      <Box
        position="relative"
        borderRadius="7px"
        overflow="hidden"
        sx={{
          aspectRatio: "4 / 3",
          background:
            "radial-gradient(120% 90% at 20% 0%, rgba(232,213,163,0.9) 0%, transparent 55%), conic-gradient(from 210deg at 70% 60%, #2D5A47, #4f8a6f, #E8D5A3, #2D5A47, #1d3d30, #2D5A47)",
        }}
      >
        <Image
          src={matiBust}
          alt="Avatar de Matías Gunsett"
          position="absolute"
          left="50%"
          bottom={0}
          h="112%"
          w="auto"
          maxW="none"
          transform="translateX(-50%)"
          filter="drop-shadow(0 6px 12px rgba(0,0,0,0.35))"
          draggable={false}
        />
        <Text
          position="absolute"
          top="6px"
          left="6px"
          px={2}
          py={0.5}
          borderRadius="full"
          bg="background"
          color="yellow"
          fontFamily="space"
          fontSize={{ base: "8px", md: "9px" }}
          fontWeight="700"
          letterSpacing="0.16em"
          textTransform="uppercase"
        >
          Brillante
        </Text>
      </Box>
      <Box px={{ base: 1, md: 1.5 }} pt={{ base: 2, md: 2.5 }} pb={{ base: 1, md: 1.5 }} color="background">
        <Flex justify="space-between" align="center" gap={2}>
          <Text fontFamily="space" fontSize={{ base: "9px", md: "10px" }} fontWeight="700" letterSpacing="0.14em" textTransform="uppercase" color="green" noOfLines={1}>
            Diseño y código
          </Text>
          <Text fontFamily="space" fontSize={{ base: "9px", md: "10px" }} fontWeight="600" flexShrink={0} aria-hidden="true">
            N° 00
          </Text>
        </Flex>
        <StickerName name="Matías Gunsett" />
        <Text fontFamily="space" fontSize={{ base: "10px", md: "xs" }} noOfLines={1}>
          Hizo las {total}
        </Text>
      </Box>
      {/* Reflejo de la lámina */}
      <Box
        className="st-glare"
        position="absolute"
        top={0}
        bottom={0}
        left="-60%"
        w="50%"
        bg="linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)"
        transform="translateX(-40%) skewX(-20deg)"
        transition={reduced ? "none" : "transform 0.8s cubic-bezier(0.23, 1, 0.32, 1)"}
        pointerEvents="none"
        aria-hidden="true"
      />
    </Box>
  </MotionBox>
);

/** "13 de 13 · Álbum completo", con la barra llena. */
const AlbumCount = ({ total }) => {
  const t = useLpTokens();
  return (
    <Box flexShrink={0} minW={{ md: "220px" }}>
      <Flex align="baseline" gap={2}>
        <Text fontWeight="800" fontSize={{ base: "4xl", md: "5xl" }} lineHeight="1" color={t.accent}>
          {total}
        </Text>
        <Text fontWeight="800" fontSize={{ base: "lg", md: "xl" }} color={t.muted}>
          de {total}
        </Text>
      </Flex>
      <Box mt={2} h="6px" borderRadius="full" bg={t.line} overflow="hidden" aria-hidden="true">
        <Box h="100%" w="100%" bg={t.accent} borderRadius="full" />
      </Box>
      <Eyebrow mt={2} fontSize="10px">
        Figuritas pegadas · álbum completo
      </Eyebrow>
    </Box>
  );
};

const OptionC = ({ number = "04" }) => {
  const t = useLpTokens();
  const reduced = useReducedMotion();
  const { total, all, visible, positions, showFilter, filter, setFilter, open, modal } = useMoreProjects();
  const [expanded, setExpanded] = useState(false);

  if (total === 0) return null;

  const collapsible = visible.length > MOBILE_FIRST;

  return (
    <MasProyectosShell modal={modal}>
      <Flex direction={{ base: "column", md: "row" }} align={{ base: "flex-start", md: "flex-end" }} justify="space-between" gap={{ base: 6, md: 10 }} mb={{ base: 8, md: 10 }}>
        <SectionHeader number={number} title="Más proyectos" subtitle="El álbum de las webs entregadas. Tocá cualquier figurita para verla por dentro." />
        <AlbumCount total={total} />
      </Flex>

      {showFilter && (
        <PositionFilter positions={positions} value={filter} onChange={setFilter} counts={{ total, by: countBy(all) }} mb={{ base: 5, md: 8 }} />
      )}
      <LiveCount n={visible.length} filter={filter} />

      <Grid
        as="ol"
        key={filter}
        templateColumns={{ base: "repeat(2, minmax(0, 1fr))", md: "repeat(3, minmax(0, 1fr))", lg: "repeat(4, minmax(0, 1fr))", xl: "repeat(5, minmax(0, 1fr))" }}
        gap={{ base: 3, md: 5 }}
        rowGap={{ base: 4, md: 7 }}
        listStyleType="none"
        m={0}
        p={0}
      >
        {filter === ALL && <ShinySticker total={total} reduced={reduced} />}
        {visible.map((p, i) => (
          <Sticker
            key={p.slug}
            player={p}
            index={i}
            onOpen={open}
            reduced={reduced}
            hiddenOnMobile={collapsible && !expanded && i >= MOBILE_FIRST}
          />
        ))}
      </Grid>

      {collapsible && !expanded && (
        <Flex display={{ base: "flex", md: "none" }} justify="center" mt={6}>
          <PlainButton
            type="button"
            onClick={() => {
              setExpanded(true);
              // El botón desaparece: el foco pasa a la primera figurita que se destapó.
              const nth = MOBILE_FIRST + 1 + (filter === ALL ? 1 : 0);
              requestAnimationFrame(() => document.querySelector(`#mas-proyectos ol > li:nth-child(${nth}) button`)?.focus());
            }}
            minH="44px"
            px={6}
            borderRadius="full"
            border="1px solid"
            borderColor={t.accent}
            color={t.accent}
            fontFamily="space"
            fontSize="sm"
            fontWeight="700"
            letterSpacing="0.1em"
            textTransform="uppercase"
            _focusVisible={{ outline: "2px solid", outlineColor: t.accent, outlineOffset: "3px" }}
            sx={{ transition: "transform 0.16s ease-out", "&:active": { transform: "scale(0.97)" } }}
          >
            Ver las {visible.length} figuritas
          </PlainButton>
        </Flex>
      )}
    </MasProyectosShell>
  );
};

export default OptionC;
