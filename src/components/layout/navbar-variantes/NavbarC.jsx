import { Box, Flex, Image, Link, Text, useColorMode } from "@chakra-ui/react";
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring } from "framer-motion";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { FiArrowRight, FiMoon, FiSun } from "react-icons/fi";
import { MotionBox } from "../../ui/Motion";
import { useSiteNav } from "../../../hooks/useSiteNav";
import { scrollToSection } from "../../../utils/scrollToSection";
import { BRAND } from "../../../config/brand";
import sportfolioLogo from "../../../assets/sportfolio_web_logo.webp";
import { NavContactRow, MenuGlyph } from "./NavShared";
import {
  focusRing,
  selectSection,
  useActiveSection,
  useNavMenu,
  useNavTokens,
  useSwitchTarget,
} from "./navHooks";

/**
 * Opción C · "Isla".
 *
 * Una píldora flotante centrada, tipo dynamic island. Cerrada muestra un
 * anillo con el progreso de scroll y el número de la sección, el nombre de
 * la sección visible (arriba de todo, la marca de la página), el salto a la
 * otra página y el botón de menú. Abierta, la misma píldora se estira en una
 * tarjeta con el índice, el cambio de página y el modo claro/oscuro.
 */

const MotionCircle = motion.circle;

const EASE = [0.22, 1, 0.36, 1];
const SPRING = { type: "spring", stiffness: 380, damping: 34 };

/** Anillo de progreso con el número de la sección en el centro. */
const ProgressRing = ({ progress, number, t }) => (
  <Box position="relative" w="40px" h="40px" flexShrink={0} aria-hidden="true">
    <svg width="40" height="40" viewBox="0 0 40 40" style={{ transform: "rotate(-90deg)" }}>
      <circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" strokeOpacity="0.16" strokeWidth="2" />
      <MotionCircle
        cx="20"
        cy="20"
        r="17"
        fill="none"
        stroke={t.dark ? "#E8D5A3" : "#2D5A47"}
        strokeWidth="2"
        strokeLinecap="round"
        style={{ pathLength: progress }}
      />
    </svg>
    <Flex position="absolute" inset={0} align="center" justify="center" fontFamily="space" fontSize="11px" fontWeight="600" color={t.accent}>
      {number}
    </Flex>
  </Box>
);

/** Lo que dice la isla: la marca en el inicio, la sección después. */
const IslandLabel = ({ link, sport, t }) => {
  const isHome = link.id === "home";
  return (
    <Box position="relative" overflow="hidden" minW={0} flex={{ base: "1", md: "0 1 auto" }} h="24px">
      <AnimatePresence mode="popLayout" initial={false}>
        <MotionBox
          key={link.id}
          display="flex"
          alignItems="center"
          h="24px"
          initial={{ y: 18, opacity: 0, filter: "blur(4px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={{ y: -18, opacity: 0, filter: "blur(4px)" }}
          transition={{ duration: 0.32, ease: EASE }}
        >
          {isHome && sport ? (
            <Image src={sportfolioLogo} alt="Sportfolio Web" h="18px" w="auto" htmlWidth={1942} htmlHeight={397} filter={t.dark ? "none" : "brightness(0.18)"} />
          ) : (
            <Text
              as="span"
              fontFamily={isHome ? "heading" : "space"}
              fontWeight={isHome ? "700" : "500"}
              fontSize={{ base: isHome ? "xs" : "sm", md: "sm" }}
              letterSpacing={isHome ? "0" : "0.04em"}
              textTransform={isHome ? "uppercase" : "none"}
              whiteSpace="nowrap"
              overflow="hidden"
              textOverflow="ellipsis"
            >
              {isHome ? BRAND.person : link.label}
            </Text>
          )}
        </MotionBox>
      </AnimatePresence>
    </Box>
  );
};

const SwitchChip = ({ target, t, big = false }) => (
  <Flex
    as={RouterLink}
    to={target.to}
    align="center"
    justify={big ? "space-between" : "center"}
    gap={2}
    h={big ? "52px" : "44px"}
    px={big ? 5 : { base: 3, md: 4 }}
    flexShrink={0}
    borderRadius="full"
    bg="green"
    color="beige"
    fontFamily="space"
    fontSize={big ? "sm" : "xs"}
    fontWeight="600"
    letterSpacing={{ base: "0.08em", md: "0.12em" }}
    textTransform="uppercase"
    transition="background-color 0.2s ease, color 0.2s ease"
    _hover={{ bg: "yellow", color: "background" }}
    {...focusRing(t)}
  >
    <Text as="span">{big ? `Ir a ${target.label}` : target.label}</Text>
    <FiArrowRight aria-hidden="true" />
  </Flex>
);

const ExpandedBody = ({ links, active, target, sport, onSelect, t }) => {
  const { toggleColorMode } = useColorMode();

  return (
    <MotionBox
      data-nav-panel=""
      id="navC-panel"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.25, delay: 0.12 } }}
      exit={{ opacity: 0, transition: { duration: 0.1 } }}
      px={{ base: 3, md: 4 }}
      pb={{ base: 3, md: 4 }}
      maxH="calc(100dvh - 96px)"
      overflowY="auto"
    >
      <Box as="nav" aria-label="Secciones de la página" pt={2} borderTop="1px solid" borderColor={t.line}>
        <Box display="grid" gridTemplateColumns={{ base: "1fr", md: "1fr 1fr" }} columnGap={2}>
          {links.map((link) => {
            const on = link.id === active;
            return (
              <Link
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onSelect(link.id);
                }}
                aria-current={on ? "location" : undefined}
                display="flex"
                alignItems="center"
                gap={3}
                minH="52px"
                px={3}
                borderRadius="xl"
                bg={on ? t.chip : "transparent"}
                color={on ? t.text : t.muted}
                _hover={{ textDecoration: "none", color: t.text, bg: t.chip }}
                {...focusRing(t)}
              >
                <Box as="span" fontFamily="space" fontSize="xs" color={t.accent} w="20px">{link.number}</Box>
                <Box as="span" flex="1" fontFamily="heading" fontWeight="700" fontSize={{ base: "lg", md: "xl" }} textTransform="uppercase" lineHeight="1.1">
                  {link.label}
                </Box>
                {on && <Box as="span" w="7px" h="7px" borderRadius="full" bg={t.hot} aria-hidden="true" />}
              </Link>
            );
          })}
        </Box>
      </Box>

      <Flex mt={3} gap={2} direction={{ base: "column", sm: "row" }}>
        <Box flex="1">
          <SwitchChip target={target} t={t} big />
        </Box>
        <Flex
          as="button"
          type="button"
          onClick={toggleColorMode}
          align="center"
          justify="center"
          gap={2}
          h="52px"
          px={5}
          borderRadius="full"
          border="1px solid"
          borderColor={t.line}
          fontFamily="space"
          fontSize="xs"
          letterSpacing="0.12em"
          textTransform="uppercase"
          _hover={{ bg: t.chip }}
          {...focusRing(t)}
        >
          {t.dark ? <FiSun aria-hidden="true" /> : <FiMoon aria-hidden="true" />}
          {t.dark ? "Modo claro" : "Modo oscuro"}
        </Flex>
      </Flex>

      <Flex mt={3} pt={2} px={1} borderTop="1px solid" borderColor={t.line} direction="column">
        <Text fontFamily="space" fontSize="10px" letterSpacing="0.22em" textTransform="uppercase" color={t.muted} pt={2}>
          {sport ? `Sportfolio · for ${BRAND.partner.name}` : `${BRAND.person} · Front-End Dev`}
        </Text>
        <NavContactRow t={t} />
      </Flex>
    </MotionBox>
  );
};

const NavbarC = () => {
  const { colorMode } = useColorMode();
  const t = useNavTokens(colorMode);
  const { pathname } = useLocation();
  const { links } = useSiteNav();
  const target = useSwitchTarget();
  const active = useActiveSection(links.map((l) => l.id));
  const { open, close, toggle, trapRef, toggleRef } = useNavMenu();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });

  const sport = pathname.startsWith("/sportfolio");
  const activeLink = links.find((l) => l.id === active) ?? links[0];

  return (
    <MotionConfig reducedMotion="user">
      <Box as="header" position="fixed" top={0} left={0} right={0} zIndex={90} pointerEvents="none">
        <AnimatePresence>
          {open && (
            <MotionBox
              key="scrim"
              position="fixed"
              inset={0}
              bg="blackAlpha.600"
              pointerEvents="auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={close}
              aria-hidden="true"
            />
          )}
        </AnimatePresence>

        <Flex justify="center" px={2} pt={{ base: 2, md: 3 }}>
          <MotionBox
            ref={trapRef}
            layout
            transition={SPRING}
            pointerEvents="auto"
            position="relative"
            w={open ? { base: "100%", md: "640px" } : { base: "100%", md: "auto" }}
            maxW={{ base: "100%", md: "640px" }}
            bg={t.bar}
            color={t.text}
            border="1px solid"
            borderColor={t.line}
            boxShadow={t.dark ? "0 18px 40px -18px rgba(0,0,0,0.9)" : "0 18px 40px -20px rgba(0,0,0,0.35)"}
            sx={{ backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)" }}
            style={{ borderRadius: open ? 26 : 32 }}
            overflow="hidden"
          >
            <MotionBox layout="position" display="flex" alignItems="center" gap={{ base: 2, md: 3 }} h="52px" pl="5px" pr="4px">
              <Link
                href="#home"
                onClick={(e) => {
                  e.preventDefault();
                  if (open) selectSection(close, "home");
                  else scrollToSection("home");
                }}
                display="flex"
                alignItems="center"
                gap={{ base: 2, md: 3 }}
                minW={0}
                flex={{ base: "1", md: "0 1 auto" }}
                pr={{ md: 2 }}
                borderRadius="full"
                title="Volver al inicio"
                _hover={{ textDecoration: "none" }}
                {...focusRing(t)}
              >
                <ProgressRing progress={progress} number={activeLink.number} t={t} />
                <IslandLabel link={activeLink} sport={sport} t={t} />
              </Link>

              <SwitchChip target={target} t={t} />

              <Flex
                as="button"
                type="button"
                ref={toggleRef}
                onClick={toggle}
                aria-expanded={open}
                aria-controls="navC-panel"
                aria-label={open ? "Cerrar menú" : "Abrir menú"}
                align="center"
                justify="center"
                w="44px"
                h="44px"
                flexShrink={0}
                borderRadius="full"
                bg={t.chip}
                _hover={{ color: t.hot }}
                {...focusRing(t)}
              >
                <MenuGlyph open={open} w={16} />
              </Flex>
            </MotionBox>

            <AnimatePresence initial={false}>
              {open && (
                <ExpandedBody
                  key="body"
                  links={links}
                  active={active}
                  target={target}
                  sport={sport}
                  onSelect={(id) => selectSection(close, id)}
                  t={t}
                />
              )}
            </AnimatePresence>
          </MotionBox>
        </Flex>
      </Box>
    </MotionConfig>
  );
};

export default NavbarC;
