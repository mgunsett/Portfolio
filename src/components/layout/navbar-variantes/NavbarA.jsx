import { useEffect, useRef } from "react";
import { Box, Flex, Link, Text, useColorMode } from "@chakra-ui/react";
import { AnimatePresence, MotionConfig, useScroll, useSpring } from "framer-motion";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { FiGitBranch, FiArrowRight } from "react-icons/fi";
import { MotionBox } from "../../ui/Motion";
import { useSiteNav } from "../../../hooks/useSiteNav";
import { scrollToSection } from "../../../utils/scrollToSection";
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
 * Opción A · "Editor".
 *
 * La barra es el chrome de un editor: a la izquierda la ruta del archivo
 * abierto (`~/portfolio/proyectos`), que cambia con la sección visible; al
 * centro las pestañas de las secciones; a la derecha el cambio de "rama"
 * Portfolio ⇄ Sportfolio. Una línea de 2px abajo marca el progreso de scroll.
 * En mobile las pestañas pasan a un panel tipo "explorador de archivos".
 */

const BAR_H = "56px";

/** "Más proyectos" → "más-proyectos": el segmento de ruta de cada sección. */
const slug = (label) => label.toLowerCase().replace(/\s+/g, "-");

const projectOf = (pathname) => (pathname.startsWith("/sportfolio") ? "sportfolio" : "portfolio");

const Crumb = ({ project, link, t }) => (
  <Link
    href="#home"
    onClick={(e) => {
      e.preventDefault();
      scrollToSection("home");
    }}
    title="Volver al inicio"
    display="flex"
    alignItems="center"
    minH="44px"
    minW={0}
    fontFamily="mono"
    fontSize={{ base: "12px", md: "13px" }}
    whiteSpace="nowrap"
    overflow="hidden"
    color={t.muted}
    borderRadius="sm"
    _hover={{ textDecoration: "none", color: t.text }}
    {...focusRing(t)}
  >
    <Box as="span" color={t.accent}>~/</Box>
    <Box as="span">{project}/</Box>
    <Box as="span" position="relative" display="inline-block" overflow="hidden" minW={0} textOverflow="ellipsis" color={t.text}>
      <AnimatePresence mode="popLayout" initial={false}>
        <MotionBox
          as="span"
          key={link?.id}
          display="inline-block"
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          {link ? slug(link.label) : ""}
        </MotionBox>
      </AnimatePresence>
    </Box>
    <Box
      as="span"
      aria-hidden="true"
      ml="2px"
      w="7px"
      h="14px"
      bg={t.hot}
      flexShrink={0}
      sx={{
        animation: "navA-caret 1.1s steps(1) infinite",
        "@keyframes navA-caret": { "50%": { opacity: 0 } },
        "@media (prefers-reduced-motion: reduce)": { animation: "none" },
      }}
    />
  </Link>
);

/** Pestañas de editor: la activa lleva la línea superior y el fondo levantado. */
const Tabs = ({ links, active, t }) => {
  const scrollerRef = useRef(null);

  // Mantiene la pestaña activa a la vista si la tira desborda.
  useEffect(() => {
    const el = scrollerRef.current?.querySelector('[aria-current="location"]');
    el?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active]);

  return (
    <Box
      as="nav"
      aria-label="Secciones de la página"
      ref={scrollerRef}
      display={{ base: "none", lg: "flex" }}
      flex="1"
      minW={0}
      h="100%"
      overflowX="auto"
      sx={{
        scrollbarWidth: "none",
        "&::-webkit-scrollbar": { display: "none" },
        maskImage: "linear-gradient(90deg, #000 92%, transparent)",
      }}
    >
      {links.map((link) => {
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
            alignItems="center"
            gap={2}
            h="100%"
            px={{ lg: 3, "2xl": 4 }}
            flexShrink={0}
            fontFamily="mono"
            fontSize="12px"
            whiteSpace="nowrap"
            color={on ? t.text : t.muted}
            bg={on ? t.chip : "transparent"}
            borderRight="1px solid"
            borderColor={t.line}
            transition="color 0.2s ease, background-color 0.2s ease"
            _hover={{ textDecoration: "none", color: t.text }}
            _focusVisible={{ outline: `2px solid ${t.focus}`, outlineOffset: "-2px" }}
          >
            {on && (
              <MotionBox
                layoutId="navA-tab"
                position="absolute"
                top={0}
                left={0}
                right={0}
                h="2px"
                bg={t.hot}
                transition={{ type: "spring", stiffness: 420, damping: 38 }}
              />
            )}
            <Box as="span" color={t.accent}>{link.number}</Box>
            {slug(link.label)}
          </Link>
        );
      })}
    </Box>
  );
};

/** Cambio de proyecto como "rama": la actual con el ícono de branch, la otra es el botón. */
const ProjectSwitch = ({ project, target, t }) => (
  <Flex
    align="stretch"
    h="44px"
    flexShrink={0}
    border="1px solid"
    borderColor={t.line}
    borderRadius="md"
    overflow="hidden"
    fontFamily="mono"
    fontSize="12px"
  >
    <Flex
      align="center"
      gap={2}
      px={3}
      color={t.muted}
      display={{ base: "none", md: "flex" }}
      title="Proyecto actual"
    >
      <FiGitBranch aria-hidden="true" />
      <Text as="span" color={t.text}>{project}</Text>
    </Flex>
    <Flex
      as={RouterLink}
      to={target.to}
      align="center"
      gap={2}
      px={3}
      bg="green"
      color="beige"
      transition="background-color 0.2s ease, color 0.2s ease"
      _hover={{ bg: "yellow", color: "background" }}
      _focusVisible={{ outline: `2px solid ${t.focus}`, outlineOffset: "-3px" }}
    >
      <Text as="span" display={{ base: "none", sm: "inline" }} opacity={0.75}>checkout</Text>
      <Text as="span" fontWeight="600">{target.label.toLowerCase()}</Text>
      <FiArrowRight aria-hidden="true" />
    </Flex>
  </Flex>
);

/** Panel mobile: explorador de archivos con las secciones como archivos del proyecto. */
const ExplorerPanel = ({ links, active, project, target, onSelect, t }) => (
  <MotionBox
    data-nav-panel=""
    id="navA-panel"
    initial={{ opacity: 0, y: -8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
    h={`calc(100dvh - ${BAR_H})`}
    overflowY="auto"
    bg={t.panel}
    sx={{ backdropFilter: "blur(18px)", WebkitBackdropFilter: "blur(18px)" }}
    px={{ base: 4, md: 8 }}
    pt={6}
    pb={28}
    display={{ lg: "none" }}
  >
    <Text fontFamily="mono" fontSize="11px" letterSpacing="0.18em" color={t.muted} textTransform="uppercase" mb={3}>
      Explorador
    </Text>
    <Text fontFamily="mono" fontSize="sm" color={t.text} mb={1}>
      <Box as="span" color={t.accent}>▾ </Box>~/{project}
    </Text>

    <Box as="nav" aria-label="Secciones de la página">
      {links.map((link, i) => {
        const on = link.id === active;
        const last = i === links.length - 1;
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
            pl={2}
            pr={3}
            borderRadius="md"
            fontFamily="mono"
            fontSize="lg"
            color={on ? t.text : t.muted}
            bg={on ? t.chip : "transparent"}
            _hover={{ textDecoration: "none", color: t.text }}
            {...focusRing(t)}
          >
            <Box as="span" color={t.dark ? "whiteAlpha.400" : "blackAlpha.500"} aria-hidden="true">
              {last ? "└─" : "├─"}
            </Box>
            <Box as="span" color={t.accent} fontSize="sm">{link.number}</Box>
            <Box as="span" flex="1">{slug(link.label)}</Box>
            {on && <Box as="span" w="8px" h="8px" borderRadius="full" bg={t.hot} aria-hidden="true" />}
          </Link>
        );
      })}
    </Box>

    <Box mt={8} pt={6} borderTop="1px solid" borderColor={t.line}>
      <Text fontFamily="mono" fontSize="11px" letterSpacing="0.18em" color={t.muted} textTransform="uppercase" mb={3}>
        Proyectos
      </Text>
      <Flex direction="column" gap={2}>
        <Flex align="center" gap={3} minH="48px" px={3} borderRadius="md" border="1px solid" borderColor={t.line} fontFamily="mono" color={t.text}>
          <FiGitBranch aria-hidden="true" />
          {project}
          <Text as="span" ml="auto" fontSize="xs" color={t.muted}>actual</Text>
        </Flex>
        <Flex
          as={RouterLink}
          to={target.to}
          align="center"
          gap={3}
          minH="48px"
          px={3}
          borderRadius="md"
          bg="green"
          color="beige"
          fontFamily="mono"
          fontWeight="600"
          _hover={{ bg: "yellow", color: "background" }}
          {...focusRing(t)}
        >
          <FiGitBranch aria-hidden="true" />
          {target.label.toLowerCase()}
          <Box as="span" ml="auto"><FiArrowRight aria-hidden="true" /></Box>
        </Flex>
      </Flex>
    </Box>

    <NavContactRow t={t} mono mt={8} pt={4} borderTop="1px solid" borderColor={t.line} />
  </MotionBox>
);

const NavbarA = () => {
  const { colorMode } = useColorMode();
  const t = useNavTokens(colorMode);
  const { pathname } = useLocation();
  const { links } = useSiteNav();
  const target = useSwitchTarget();
  const active = useActiveSection(links.map((l) => l.id));
  const { open, close, toggle, trapRef, toggleRef } = useNavMenu();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });

  const project = projectOf(pathname);
  const activeLink = links.find((l) => l.id === active) ?? links[0];

  return (
    <MotionConfig reducedMotion="user">
      <Box as="header" ref={trapRef} position="fixed" top={0} left={0} right={0} zIndex={90} color={t.text}>
        <Box
          position="relative"
          bg={t.bar}
          borderBottom="1px solid"
          borderColor={t.line}
          sx={{ backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)" }}
        >
          <Flex h={BAR_H} align="center" gap={{ base: 2, md: 4 }} pl={{ base: 4, md: 8, lg: 10 }} pr={{ base: 2, md: 6, lg: 10 }}>
            <Box flexShrink={1} minW={0} w={{ lg: "220px", xl: "240px" }} display="flex">
              <Crumb project={project} link={activeLink} t={t} />
            </Box>

            <Tabs links={links} active={active} t={t} />
            <Box flex="1" display={{ base: "block", lg: "none" }} />

            <ProjectSwitch project={project} target={target} t={t} />

            <Flex
              as="button"
              type="button"
              ref={toggleRef}
              onClick={toggle}
              aria-expanded={open}
              aria-controls="navA-panel"
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              display={{ base: "flex", lg: "none" }}
              align="center"
              justify="center"
              w="44px"
              h="44px"
              flexShrink={0}
              borderRadius="md"
              color={t.text}
              _hover={{ bg: t.chip }}
              {...focusRing(t)}
            >
              <MenuGlyph open={open} />
            </Flex>
          </Flex>

          {/* Progreso de lectura de la página */}
          <MotionBox
            aria-hidden="true"
            position="absolute"
            left={0}
            right={0}
            bottom="-1px"
            h="2px"
            bg={t.hot}
            style={{ scaleX: progress, transformOrigin: "0% 50%" }}
          />
        </Box>

        <AnimatePresence initial={false}>
          {open && (
            <ExplorerPanel
              key="panel"
              links={links}
              active={active}
              project={project}
              target={target}
              onSelect={(id) => selectSection(close, id)}
              t={t}
            />
          )}
        </AnimatePresence>
      </Box>
    </MotionConfig>
  );
};

export default NavbarA;
