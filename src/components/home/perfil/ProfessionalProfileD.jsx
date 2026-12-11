import { useId, useRef, useState } from "react";
import { Box, Flex, Grid, Heading, Image, Link, Text, VisuallyHidden, chakra, useColorModeValue } from "@chakra-ui/react";
import { AnimatePresence, MotionConfig, useReducedMotion } from "framer-motion";
import { MotionBox } from "../../ui/Motion";
import ledLogo from "../../../assets/led_horizontal.png";
import avatarBust from "../../../assets/mati_avatar3.webp";
import {
  ALLIANCE_SPLIT, ALLIANCE_TAGLINE, AUDIENCE, EASE, INTRO, PARTNER, ROLE, SPECIALTY, SPECIALTY_BRAND, TITLE,
} from "./perfilContent";
import { BRAND, mailtoLink } from "../../../config/brand";
import { STEPS } from "../../sportfolio/servicio/steps";
import { scrollToSection } from "../../../utils/scrollToSection";

const ChakraButton = chakra.button;

/** Bajada corta a la izquierda; el párrafo completo sale con `cat bio.txt`. */
const INTRO_SHORT = "Front-end developer especializado en presencia digital para el deporte profesional: sitios que trabajan como herramienta de difusión, negociación y marca personal.";
const ChakraLabel = chakra.label;
const ChakraInput = chakra.input;

/**
 * Opción D · "Terminal".
 *
 * El perfil como un objeto de código: una terminal con pestañas (whoami,
 * bio, proceso, alianza). El stack no va acá: vive en "02 · Habilidades", y el
 * comando `stack` lleva a esa sección. Cada pestaña "tipea" su comando y después
 * imprime la salida. Además se puede escribir el comando a mano en el prompt
 * (help, whoami, stack…): es la interacción protagonista.
 *
 * La terminal es siempre oscura (también en modo claro: es un objeto, y el
 * logo de LED Sports tiene texto blanco). Con prefers-reduced-motion el
 * comando aparece completo y sin cascada.
 */

const TABS = [
  { id: "whoami", label: "whoami", cmd: "whoami" },
  { id: "bio", label: "bio", cmd: "cat bio.txt" },
  { id: "proceso", label: "proceso", cmd: "cat proceso.md" },
  { id: "alianza", label: "alianza", cmd: "cat alianza.json" },
];

/** Acepta el comando completo, el nombre de la pestaña o un alias. */
const ALIASES = {
  whoami: "whoami", quien: "whoami", "quién": "whoami", perfil: "whoami", contacto: "whoami",
  bio: "bio", "cat bio.txt": "bio", "sobre-mi": "bio", "sobre mí": "bio",
  proceso: "proceso", "cat proceso.md": "proceso", "como-trabajo": "proceso", "cómo-trabajo": "proceso",
  stack: "stack", ls: "stack", "ls ./stack": "stack", habilidades: "stack",
  alianza: "alianza", "cat alianza.json": "alianza", led: "alianza",
  help: "help", ayuda: "help", "?": "help",
};

const TYPE_SPEED = 0.03;

/* Colores de la terminal (siempre oscura). */
const T = {
  bg: "surface",
  bar: "#161616",
  text: "beige",
  dim: "whiteAlpha.700",
  key: "greenSoft",
  str: "yellow",
  line: "whiteAlpha.200",
};

/** El comando se tipea letra por letra (solo visual; el lector oye el texto entero). */
const TypedCommand = ({ text, reduce }) => (
  <Flex fontFamily="mono" fontSize={{ base: "sm", md: "md" }} align="center" wrap="wrap" mb={4}>
    <Text as="span" color={T.key} mr={2} aria-hidden="true">
      matias@portfolio ~ %
    </Text>
    <VisuallyHidden>Comando: {text}</VisuallyHidden>
    <Box as="span" aria-hidden="true" color={T.text}>
      {reduce
        ? text
        : text.split("").map((ch, i) => (
            <MotionBox
              as="span"
              key={i}
              display="inline"
              whiteSpace="pre"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.01, delay: i * TYPE_SPEED }}
            >
              {ch}
            </MotionBox>
          ))}
    </Box>
  </Flex>
);

/** Bloque de salida que aparece cuando termina de tipearse el comando. */
const Out = ({ delay = 0, children, ...props }) => (
  <MotionBox
    initial={{ opacity: 0, y: 6 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, ease: EASE, delay }}
    {...props}
  >
    {children}
  </MotionBox>
);

const Row = ({ k, children }) => (
  <Grid templateColumns={{ base: "1fr", sm: "8.5rem 1fr" }} columnGap={4} rowGap={0.5} py={1.5} borderTop="1px dashed" borderColor={T.line}>
    <Text fontFamily="mono" fontSize="sm" color={T.key}>{k}</Text>
    <Text fontFamily="space" fontSize={{ base: "md", md: "lg" }} color={T.text} fontWeight="500">{children}</Text>
  </Grid>
);

const WhoamiOut = ({ d }) => (
  <Box>
    <Out delay={d}>
      <Flex align="center" gap={4} mb={5}>
        <Box w={{ base: "64px", md: "76px" }} h={{ base: "64px", md: "76px" }} borderRadius="xl" overflow="hidden" bgGradient="radial(circle at 30% 20%, #3E7660 0%, green 70%)" flexShrink={0}>
          <Image src={avatarBust} alt="" w="100%" h="100%" objectFit="cover" objectPosition="50% 12%" loading="lazy" decoding="async" />
        </Box>
        <Box>
          <Text fontFamily="heading" fontWeight="700" fontSize={{ base: "xl", md: "2xl" }} color={T.text} lineHeight="1.1">
            {BRAND.person}
          </Text>
          <Text fontFamily="mono" fontSize="sm" color={T.dim} mt={1}>{ROLE}</Text>
        </Box>
      </Flex>
    </Out>
    {[
      ["especialidad", `${SPECIALTY} · ${SPECIALTY_BRAND}`],
      ["trabaja con", AUDIENCE.join(" · ")],
      ["junto a", PARTNER.name],
      ["contacto", <Link key="m" href={mailtoLink()} color={T.str} textDecoration="underline" textUnderlineOffset="3px" _focusVisible={{ outline: "2px solid", outlineColor: "yellow", outlineOffset: "2px" }}>{BRAND.email}</Link>],
      ["redes", SOCIALS.map(([label, href], j) => (
        <Box as="span" key={label}>
          {j > 0 && <Box as="span" color={T.dim}> · </Box>}
          <Link href={href} target="_blank" rel="noopener noreferrer" color={T.text} _hover={{ color: T.str }} _focusVisible={{ outline: "2px solid", outlineColor: "yellow", outlineOffset: "2px" }}>
            {label}
            <VisuallyHidden> (se abre en una pestaña nueva)</VisuallyHidden>
          </Link>
        </Box>
      ))],
    ].map(([k, v], i) => (
      <Out key={k} delay={d + 0.08 * (i + 1)}>
        <Row k={k}>{v}</Row>
      </Out>
    ))}
  </Box>
);

const SOCIALS = [
  ["GitHub", BRAND.social.github],
  ["LinkedIn", BRAND.social.linkedin],
  ["Instagram", BRAND.social.instagram],
];

/** `cat bio.txt`: el párrafo completo del perfil (a la izquierda queda solo la bajada). */
const BioOut = ({ d }) => (
  <Out delay={d}>
    <Text fontFamily="space" fontSize={{ base: "md", md: "lg" }} color={T.text} lineHeight="1.75" maxW="60ch">
      {INTRO}
    </Text>
  </Out>
);

/** `cat proceso.md`: los 4 pasos de trabajo (mismos textos que /sportfolio). */
const ProcessOut = ({ d }) => (
  <Box as="ol" listStyleType="none">
    {STEPS.map((p, i) => (
      <Out as="li" key={p.id} delay={d + 0.08 * i} py={3} borderTop={i ? "1px dashed" : "none"} borderColor={T.line}>
        <Text fontFamily="mono" fontSize={{ base: "sm", md: "md" }} color={T.str} fontWeight="600">
          <Text as="span" color={T.dim} aria-hidden="true">## </Text>
          0{p.n} {p.title}
        </Text>
        <Text fontFamily="space" fontSize={{ base: "sm", md: "md" }} color={T.dim} lineHeight="1.6" mt={1}>
          {p.text}
        </Text>
      </Out>
    ))}
  </Box>
);

/** `stack`: el stack ya está en la sección siguiente; la terminal lleva hasta ahí. */
const StackOut = ({ d }) => (
  <Out delay={d}>
    <Text fontFamily="mono" fontSize={{ base: "sm", md: "md" }} color={T.text}>
      El stack completo está en <J c={T.str}>02 · Habilidades</J>.
    </Text>
    <ChakraButton
      type="button"
      onClick={() => scrollToSection("habilidades")}
      mt={4}
      minH="44px"
      px={4}
      borderRadius="md"
      border="1px solid"
      borderColor="whiteAlpha.300"
      fontFamily="mono"
      fontSize="sm"
      color="beige"
      _hover={{ borderColor: "yellow", color: "yellow" }}
      _focusVisible={{ outline: "2px solid", outlineColor: "yellow", outlineOffset: "3px" }}
    >
      cd ./habilidades ↓
    </ChakraButton>
  </Out>
);

const J = ({ children, c = T.text }) => <Text as="span" color={c}>{children}</Text>;

const AllianceOut = ({ d }) => (
  <Box>
    <Out delay={d}>
      <Box as="pre" fontFamily="mono" fontSize={{ base: "xs", md: "sm" }} lineHeight="1.9" whiteSpace="pre-wrap" color={T.text}>
        <J c={T.dim}>{"{"}</J>{"\n"}
        {"  "}<J c={T.key}>"partner"</J>: <J c="ledOrange">"{PARTNER.name}"</J>,{"\n"}
        {"  "}<J c={T.key}>"rol"</J>: <J c={T.str}>"{PARTNER.role}"</J>,{"\n"}
        {"  "}<J c={T.key}>"equipo"</J>: <J c={T.dim}>{"{"}</J>{"\n"}
        {ALLIANCE_SPLIT.map((s, i) => (
          <Box as="span" key={s.who}>
            {"    "}<J c={T.key}>"{s.who}"</J>: <J c={T.str}>"{s.role}"</J>{i < ALLIANCE_SPLIT.length - 1 ? "," : ""}{"\n"}
          </Box>
        ))}
        {"  "}<J c={T.dim}>{"}"}</J>{"\n"}
        <J c={T.dim}>{"}"}</J>
      </Box>
    </Out>
    <Out delay={d + 0.15}>
      <Flex mt={5} pt={5} borderTop="1px dashed" borderColor={T.line} direction={{ base: "column", md: "row" }} gap={{ base: 4, md: 6 }} align={{ md: "center" }} justify="space-between">
        <Box>
          <Image src={ledLogo} alt={`${PARTNER.name}, ${PARTNER.role.toLowerCase()}`} h={{ base: "22px", md: "26px" }} w="auto" mb={3} loading="lazy" decoding="async" />
          <Text fontFamily="space" fontSize={{ base: "md", md: "lg" }} color={T.text} fontWeight="500" maxW="34ch">
            {ALLIANCE_TAGLINE}
          </Text>
        </Box>
        <Link
          href={PARTNER.url}
          target="_blank"
          rel="noopener noreferrer"
          display="inline-flex"
          alignItems="center"
          minH="44px"
          px={4}
          borderRadius="md"
          border="1px solid"
          borderColor="whiteAlpha.300"
          fontFamily="mono"
          fontSize="sm"
          color="beige"
          flexShrink={0}
          _hover={{ borderColor: "ledOrange", color: "ledOrange" }}
          _focusVisible={{ outline: "2px solid", outlineColor: "yellow", outlineOffset: "3px" }}
        >
          open {PARTNER.name} ↗
          <VisuallyHidden>(se abre en una pestaña nueva)</VisuallyHidden>
        </Link>
      </Flex>
    </Out>
  </Box>
);

const HelpOut = ({ d, onRun }) => (
  <Box>
    <Out delay={d}>
      <Text fontFamily="space" fontSize={{ base: "sm", md: "md" }} color={T.dim} mb={3}>
        Comandos disponibles (también podés tocarlos):
      </Text>
    </Out>
    {TABS.map((t, i) => (
      <Out key={t.id} delay={d + 0.06 * (i + 1)}>
        <ChakraButton
          type="button"
          onClick={() => onRun(t.id)}
          display="flex"
          alignItems="center"
          gap={4}
          w="100%"
          minH="44px"
          textAlign="left"
          borderTop="1px dashed"
          borderColor={T.line}
          _hover={{ bg: "whiteAlpha.50" }}
          _focusVisible={{ outline: "2px solid", outlineColor: "yellow", outlineOffset: "-2px" }}
        >
          <Text as="span" fontFamily="mono" fontSize="sm" color={T.str} minW="9rem">{t.label}</Text>
          <Text as="span" fontFamily="mono" fontSize="sm" color={T.dim}>{t.cmd}</Text>
        </ChakraButton>
      </Out>
    ))}
  </Box>
);

const ErrorOut = ({ d, cmd }) => (
  <Out delay={d}>
    <Text fontFamily="mono" fontSize={{ base: "sm", md: "md" }} color={T.text}>
      <J c="ledOrange">comando no encontrado:</J> {cmd}
    </Text>
    <Text fontFamily="mono" fontSize="sm" color={T.dim} mt={2}>
      Probá con <J c={T.str}>help</J> para ver la lista.
    </Text>
  </Out>
);

const ProfessionalProfileD = ({ number = "01" }) => {
  const reduce = useReducedMotion();
  const uid = useId();
  const [view, setView] = useState({ id: "whoami", cmd: "whoami", n: 0 });
  const [draft, setDraft] = useState("");
  const tabRefs = useRef([]);
  const inputRef = useRef(null);

  const accent = useColorModeValue("green", "yellow");
  const muted = useColorModeValue("blackAlpha.700", "whiteAlpha.700");
  const shadow = useColorModeValue("0 30px 60px -20px rgba(11,11,11,0.45)", "0 30px 80px -30px rgba(0,0,0,0.9)");
  const kbdBorder = useColorModeValue("blackAlpha.300", "whiteAlpha.300");

  const run = (id, cmd) => {
    const tab = TABS.find((t) => t.id === id);
    setView((v) => ({ id, cmd: cmd ?? tab?.cmd ?? id, n: v.n + 1 }));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const raw = draft.trim();
    if (!raw) return;
    const key = raw.toLowerCase();
    if (key === "clear") run("whoami", "whoami");
    else if (ALIASES[key]) run(ALIASES[key], raw);
    else setView((v) => ({ id: "error", cmd: raw, n: v.n + 1 }));
    setDraft("");
  };

  const onTabKey = (e, i) => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const next = e.key === "Home" ? 0 : e.key === "End" ? TABS.length - 1 : (i + dir + TABS.length) % TABS.length;
    run(TABS[next].id);
    tabRefs.current[next]?.focus();
  };

  const d = reduce ? 0 : view.cmd.length * TYPE_SPEED + 0.15;
  const activeTab = TABS.findIndex((t) => t.id === view.id);
  const panelId = `${uid}-panel`;

  return (
    <MotionConfig reducedMotion="user">
      <Box
        as="section"
        id="perfil"
        aria-labelledby="perfil-title"
        position="relative"
        px={{ base: 4, md: 12, lg: 24 }}
        py={{ base: 20, md: 28 }}
      >
        <Grid maxW="7xl" mx="auto" templateColumns={{ base: "1fr", lg: "5fr 7fr" }} gap={{ base: 10, lg: 16 }} alignItems="center">
          {/* Título + intro */}
          <Box px={{ base: 2, md: 0 }}>
            <Flex align="center" gap={4} mb={6}>
              <Box w={3} h={3} bg="yellow" borderRadius="full" />
              <Text fontFamily="space" fontSize="sm" letterSpacing="0.2em" fontWeight="semibold" color={accent}>
                {number}
              </Text>
            </Flex>
            <Heading
              as="h2"
              id="perfil-title"
              fontSize={{ base: "4xl", md: "5xl", xl: "6xl" }}
              fontWeight="700"
              textTransform="uppercase"
              lineHeight="0.95"
              letterSpacing="-0.02em"
              mb={6}
            >
              {TITLE[0]}
              <br />
              <Box as="span" color={accent}>{TITLE[1]}</Box>
            </Heading>
            <Text fontFamily="space" fontSize={{ base: "md", md: "lg" }} lineHeight="1.7" color={muted} maxW="48ch" mb={8}>
              {INTRO_SHORT}
            </Text>
            <Text fontFamily="space" fontSize="sm" color={muted}>
              Explorá el perfil desde la terminal: tocá una pestaña o escribí{" "}
              <Box as="kbd" fontFamily="mono" px={1.5} py={0.5} borderRadius="md" border="1px solid" borderColor={kbdBorder} fontSize="xs">
                help
              </Box>
              .
            </Text>
          </Box>

          {/* Terminal */}
          <MotionBox
            borderRadius={{ base: "xl", md: "2xl" }}
            bg={T.bg}
            color={T.text}
            border="1px solid"
            borderColor="whiteAlpha.200"
            boxShadow={shadow}
            overflow="hidden"
            initial={{ opacity: 0, y: 30, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8, ease: EASE }}
            onClick={(e) => {
              if (e.target === e.currentTarget) inputRef.current?.focus();
            }}
          >
            {/* Barra de la ventana */}
            <Flex align="center" gap={3} px={4} h="44px" bg={T.bar} borderBottom="1px solid" borderColor={T.line}>
              <Flex gap={1.5} aria-hidden="true">
                <Box w="11px" h="11px" borderRadius="full" bg="#FF5F57" />
                <Box w="11px" h="11px" borderRadius="full" bg="yellow" />
                <Box w="11px" h="11px" borderRadius="full" bg="greenSoft" />
              </Flex>
              <Text flex="1" textAlign="center" fontFamily="mono" fontSize="xs" color={T.dim} pr={{ base: 0, md: 12 }} noOfLines={1}>
                matias-gunsett — perfil.sh
              </Text>
            </Flex>

            {/* Pestañas */}
            <Flex
              role="tablist"
              aria-label="Secciones del perfil"
              borderBottom="1px solid"
              borderColor={T.line}
              overflowX="auto"
              sx={{ scrollbarWidth: "none", "&::-webkit-scrollbar": { display: "none" } }}
            >
              {TABS.map((t, i) => {
                const on = i === activeTab;
                return (
                  <ChakraButton
                    key={t.id}
                    ref={(el) => (tabRefs.current[i] = el)}
                    type="button"
                    role="tab"
                    id={`${uid}-tab-${t.id}`}
                    aria-selected={on}
                    aria-controls={panelId}
                    tabIndex={on || (activeTab === -1 && i === 0) ? 0 : -1}
                    onClick={() => run(t.id)}
                    onKeyDown={(e) => onTabKey(e, i)}
                    position="relative"
                    flex={{ base: "1 0 auto", md: "0 0 auto" }}
                    minH="44px"
                    px={{ base: 2.5, md: 5 }}
                    fontFamily="mono"
                    fontSize={{ base: "xs", md: "sm" }}
                    color={on ? T.str : T.dim}
                    bg={on ? T.bg : "transparent"}
                    borderRight="1px solid"
                    borderColor={T.line}
                    transition="color 0.2s ease, background-color 0.2s ease"
                    _hover={{ color: on ? T.str : T.text }}
                    _focusVisible={{ outline: "2px solid", outlineColor: "yellow", outlineOffset: "-2px" }}
                  >
                    {t.label}
                    {on && (
                      <MotionBox
                        layoutId={`${uid}-tab-line`}
                        position="absolute"
                        left={0}
                        right={0}
                        bottom="-1px"
                        h="2px"
                        bg="yellow"
                        transition={{ duration: 0.35, ease: EASE }}
                      />
                    )}
                  </ChakraButton>
                );
              })}
            </Flex>

            {/* Salida */}
            <Box
              id={panelId}
              role="tabpanel"
              aria-labelledby={activeTab >= 0 ? `${uid}-tab-${view.id}` : undefined}
              aria-label={activeTab >= 0 ? undefined : "Salida de la terminal"}
              aria-live="polite"
              px={{ base: 4, md: 7 }}
              pt={{ base: 5, md: 6 }}
              pb={{ base: 4, md: 5 }}
              minH={{ base: "380px", md: "430px" }}
            >
              <AnimatePresence mode="wait" initial={false}>
                <MotionBox
                  key={view.n}
                  initial={{ opacity: 1 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                >
                  <TypedCommand text={view.cmd} reduce={reduce} />
                  {view.id === "whoami" && <WhoamiOut d={d} />}
                  {view.id === "bio" && <BioOut d={d} />}
                  {view.id === "proceso" && <ProcessOut d={d} />}
                  {view.id === "stack" && <StackOut d={d} />}
                  {view.id === "alianza" && <AllianceOut d={d} />}
                  {view.id === "help" && <HelpOut d={d} onRun={(id) => run(id)} />}
                  {view.id === "error" && <ErrorOut d={d} cmd={view.cmd} />}
                </MotionBox>
              </AnimatePresence>
            </Box>

            {/* Prompt editable */}
            <Flex
              as="form"
              onSubmit={onSubmit}
              align="center"
              gap={2}
              px={{ base: 4, md: 7 }}
              minH="60px"
              borderTop="1px solid"
              borderColor={T.line}
              bg={T.bar}
              _focusWithin={{ boxShadow: "inset 0 0 0 2px var(--chakra-colors-yellow)" }}
            >
              <Text as="span" fontFamily="mono" fontSize="sm" color={T.key} aria-hidden="true" flexShrink={0}>
                ~ %
              </Text>
              <ChakraLabel htmlFor={`${uid}-input`} srOnly>
                Escribí un comando (por ejemplo: help, whoami, bio)
              </ChakraLabel>
              <ChakraInput
                ref={inputRef}
                id={`${uid}-input`}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="escribí un comando…"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="send"
                flex="1"
                minW={0}
                minH="44px"
                bg="transparent"
                border="none"
                outline="none"
                fontFamily="mono"
                fontSize={{ base: "16px", md: "sm" }}
                color={T.text}
                caretColor="var(--chakra-colors-yellow)"
                _placeholder={{ color: "whiteAlpha.600" }}
              />
              <ChakraButton
                type="submit"
                minH="44px"
                px={3}
                borderRadius="md"
                fontFamily="mono"
                fontSize="xs"
                color="black"
                bg="yellow"
                flexShrink={0}
                _hover={{ bg: "beige" }}
                _focusVisible={{ outline: "2px solid", outlineColor: "beige", outlineOffset: "2px" }}
              >
                enter ↵
              </ChakraButton>
            </Flex>
          </MotionBox>
        </Grid>
      </Box>
    </MotionConfig>
  );
};

export default ProfessionalProfileD;
