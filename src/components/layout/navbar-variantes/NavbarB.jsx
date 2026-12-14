import { useState } from "react";
import { Box, Flex, Image, Link, Text, useColorMode } from "@chakra-ui/react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";
import { MotionBox } from "../../ui/Motion";
import { useSiteNav } from "../../../hooks/useSiteNav";
import { useScrolled } from "../../../hooks/useScrolled";
import { scrollToSection } from "../../../utils/scrollToSection";
import { BRAND } from "../../../config/brand";
import sportfolioLogo from "../../../assets/sportfolio_web_logo.webp";
import { NavContactRow, MenuGlyph } from "./NavShared";
import {
  focusRing,
  selectSection,
  useActiveSection,
  useHideOnScroll,
  useNavMenu,
  useNavTokens,
  useSwitchTarget,
} from "./navHooks";

/**
 * Opción B · "Índice".
 *
 * Barra editorial y silenciosa: firma a la izquierda (nombre en Portfolio,
 * logo en Sportfolio), índice numerado a la derecha con un subrayado que
 * viaja a la sección visible, y el botón a la otra página. Nace transparente
 * sobre el hero, se esconde al bajar (las escenas fijadas ganan pantalla
 * completa) y vuelve apenas el usuario sube.
 */

const BAR_H = "64px";

const Brand = ({ sport, t }) => (
  <Link
    href="#home"
    onClick={(e) => {
      e.preventDefault();
      scrollToSection("home");
    }}
    display="flex"
    alignItems="center"
    gap={3}
    minH="44px"
    flexShrink={0}
    borderRadius="sm"
    _hover={{ textDecoration: "none" }}
    {...focusRing(t)}
  >
    {sport ? (
      <>
        <Image
          src={sportfolioLogo}
          alt="Sportfolio Web — inicio"
          h={{ base: "22px", md: "26px" }}
          w="auto"
          htmlWidth={1942}
          htmlHeight={397}
          filter={t.dark ? "none" : "brightness(0.18)"}
        />
        <Text
          as="span"
          display={{ base: "none", md: "inline" }}
          fontFamily="space"
          fontSize="10px"
          letterSpacing="0.22em"
          textTransform="uppercase"
          color={t.muted}
          pl={3}
          borderLeft="1px solid"
          borderColor={t.line}
        >
          for {BRAND.partner.name}
        </Text>
      </>
    ) : (
      <>
        <Text as="span" fontFamily="heading" fontWeight="700" fontSize={{ base: "md", md: "lg" }} letterSpacing="-0.01em" textTransform="uppercase" lineHeight="1">
          Matías Gunsett
        </Text>
        <Text
          as="span"
          display={{ base: "none", md: "inline" }}
          fontFamily="space"
          fontSize="10px"
          letterSpacing="0.22em"
          textTransform="uppercase"
          color={t.muted}
          pl={3}
          borderLeft="1px solid"
          borderColor={t.line}
        >
          Front-End Dev
        </Text>
      </>
    )}
  </Link>
);

/** Índice en línea (xl+): número volado + etiqueta, subrayado compartido en la activa. */
const InlineIndex = ({ links, active, t }) => (
  <Flex as="nav" aria-label="Secciones de la página" display={{ base: "none", xl: "flex" }} align="center" gap={{ xl: 1, "2xl": 3 }} ml="auto">
    {links
      .filter((l) => l.id !== "home")
      .map((link) => {
        const on = link.id === active;
        return (
          <Link
            key={link.id}
            href={`#${link.id}`}
            onClick={(e) => {
              e.preventDefault();
              scrollToSection(link.id);
            }}
            aria-current={on ? "location" : undefined}
            position="relative"
            display="flex"
            alignItems="flex-start"
            gap="3px"
            minH="44px"
            px={2.5}
            pt="13px"
            fontFamily="space"
            fontSize="12px"
            fontWeight="500"
            letterSpacing="0.1em"
            textTransform="uppercase"
            whiteSpace="nowrap"
            color={on ? t.text : t.muted}
            transition="color 0.2s ease"
            borderRadius="sm"
            _hover={{ textDecoration: "none", color: t.text }}
            {...focusRing(t)}
          >
            <Box as="span" fontSize="9px" color={t.accent} mt="-3px">{link.number}</Box>
            {link.label}
            {on && (
              <MotionBox
                layoutId="navB-underline"
                position="absolute"
                left={2.5}
                right={2.5}
                bottom="9px"
                h="1px"
                bg={t.hot}
                transition={{ type: "spring", stiffness: 380, damping: 36 }}
              />
            )}
          </Link>
        );
      })}
  </Flex>
);

const SwitchButton = ({ target, t, full = false }) => (
  <Flex
    as={RouterLink}
    to={target.to}
    align="center"
    justify={full ? "space-between" : "center"}
    gap={2}
    h={full ? "56px" : "44px"}
    px={full ? 5 : { base: 3, md: 4 }}
    flexShrink={0}
    bg="green"
    color="beige"
    borderRadius="md"
    fontFamily="space"
    fontSize={full ? "md" : { base: "11px", md: "xs" }}
    fontWeight="600"
    letterSpacing="0.14em"
    textTransform="uppercase"
    transition="background-color 0.2s ease, color 0.2s ease, transform 0.2s ease"
    _hover={{ bg: "yellow", color: "background", transform: "translateY(-1px)" }}
    {...focusRing(t)}
  >
    {target.label}
    <FiArrowUpRight aria-hidden="true" size={full ? 20 : 16} />
  </Flex>
);

/** Panel mobile/tablet: índice grande, la sección actual marcada. */
const IndexPanel = ({ links, active, target, onSelect, t }) => (
  <MotionBox
    data-nav-panel=""
    id="navB-panel"
    initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
    animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
    exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    h={`calc(100dvh - ${BAR_H})`}
    overflowY="auto"
    bg={t.panel}
    sx={{ backdropFilter: "blur(18px)", WebkitBackdropFilter: "blur(18px)" }}
    display={{ xl: "none" }}
  >
    <Flex direction="column" minH="100%" px={{ base: 5, md: 10 }} pt={{ base: 6, md: 10 }} pb={28} maxW="4xl" mx="auto">
      <Text fontFamily="space" fontSize="10px" letterSpacing="0.3em" textTransform="uppercase" color={t.muted} mb={2}>
        Índice
      </Text>
      <Box as="nav" aria-label="Secciones de la página">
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
              alignItems="baseline"
              gap={4}
              py={{ base: 2.5, md: 3 }}
              borderBottom="1px solid"
              borderColor={t.line}
              color={on ? t.hot : t.text}
              _hover={{ textDecoration: "none", color: t.hot }}
              {...focusRing(t)}
            >
              <Box as="span" fontFamily="space" fontSize="xs" letterSpacing="0.2em" color={t.accent} w="24px" flexShrink={0}>
                {link.number}
              </Box>
              <Box as="span" flex="1" fontFamily="heading" fontWeight="700" fontSize={{ base: "2xl", md: "4xl" }} textTransform="uppercase" lineHeight="1.15">
                {link.label}
              </Box>
              {on && (
                <Box as="span" fontFamily="space" fontSize="10px" letterSpacing="0.2em" textTransform="uppercase" color={t.muted} alignSelf="center">
                  Estás acá
                </Box>
              )}
            </Link>
          );
        })}
      </Box>

      <Box mt="auto" pt={8}>
        <SwitchButton target={target} t={t} full />
        <NavContactRow t={t} mt={4} />
      </Box>
    </Flex>
  </MotionBox>
);

const NavbarB = () => {
  const { colorMode } = useColorMode();
  const t = useNavTokens(colorMode);
  const { pathname } = useLocation();
  const { links } = useSiteNav();
  const target = useSwitchTarget();
  const active = useActiveSection(links.map((l) => l.id));
  const scrolled = useScrolled(60);
  const hidden = useHideOnScroll(160);
  const { open, close, toggle, trapRef, toggleRef } = useNavMenu();

  const [focused, setFocused] = useState(false);

  const sport = pathname.startsWith("/sportfolio");
  const solid = scrolled || open;

  return (
    <MotionConfig reducedMotion="user">
      <MotionBox
        as="header"
        ref={trapRef}
        position="fixed"
        top={0}
        left={0}
        right={0}
        zIndex={90}
        color={t.text}
        animate={{ y: hidden && !open && !focused ? "-100%" : "0%" }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        // Si el foco entra por teclado a la barra escondida, se muestra.
        onFocusCapture={(e) => setFocused(e.target.matches(":focus-visible"))}
        onBlurCapture={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocused(false)}
      >
        <Box
          bg={solid ? t.bar : "transparent"}
          borderBottom="1px solid"
          borderColor={solid && !open ? t.line : "transparent"}
          sx={solid ? { backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)" } : undefined}
          transition="background-color 0.35s ease, border-color 0.35s ease"
        >
          <Flex h={BAR_H} align="center" gap={{ base: 2, md: 4, xl: 6 }} px={{ base: 4, md: 10, xl: 12 }}>
            <Brand sport={sport} t={t} />
            <InlineIndex links={links} active={active} t={t} />
            <Box flex="1" display={{ base: "block", xl: "none" }} />
            <SwitchButton target={target} t={t} />
            <Flex
              as="button"
              type="button"
              ref={toggleRef}
              onClick={toggle}
              aria-expanded={open}
              aria-controls="navB-panel"
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              display={{ base: "flex", xl: "none" }}
              align="center"
              justify="center"
              gap={3}
              h="44px"
              minW="44px"
              px={{ base: 0, md: 3 }}
              flexShrink={0}
              borderRadius="md"
              fontFamily="space"
              fontSize="xs"
              letterSpacing="0.2em"
              textTransform="uppercase"
              _hover={{ color: t.hot }}
              {...focusRing(t)}
            >
              <MenuGlyph open={open} />
              <Box as="span" display={{ base: "none", md: "inline" }} aria-hidden="true">
                {open ? "Cerrar" : "Menú"}
              </Box>
            </Flex>
          </Flex>
        </Box>

        <AnimatePresence initial={false}>
          {open && (
            <IndexPanel
              key="panel"
              links={links}
              active={active}
              target={target}
              onSelect={(id) => selectSection(close, id)}
              t={t}
            />
          )}
        </AnimatePresence>
      </MotionBox>
    </MotionConfig>
  );
};

export default NavbarB;
