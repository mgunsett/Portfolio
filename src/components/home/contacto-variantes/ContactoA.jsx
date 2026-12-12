import { useState } from "react";
import {
  Box, Flex, Grid, Text, VisuallyHidden, VisuallyHiddenInput, chakra, useColorModeValue,
} from "@chakra-ui/react";
import { AnimatePresence, MotionConfig, useReducedMotion } from "framer-motion";
import { FiArrowUpRight, FiCheck, FiCopy, FiMail } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { MotionBox } from "../../ui/Motion";
import WhatsAppButton from "../../ui/WhatsAppButton";
import { BRAND, mailtoLink } from "../../../config/brand";
import { trackEmail, trackSocial } from "../../../lib/analytics";
import ContactoHeader from "./ContactoHeader";
import {
  EASE, LEAD, PROJECT_TYPES, SOCIALS, TIMINGS, buildMessage, buildSubject, findTiming, findType,
} from "./contactoContent";
import { useCopy } from "./useCopy";

/**
 * Opción A · "Request".
 *
 * Sigue la línea de la terminal del Perfil y del editor de Habilidades, con
 * otro objeto de código: el formulario de contacto ES una request. A medida
 * que el visitante completa los campos, a la derecha se arma en vivo el
 * `fetch("/contacto", { method: "POST", body })` de `contacto.js`. La tarjeta
 * verde de marca es el "send": muestra el mensaje en castellano tal como va a
 * llegar y lo envía por WhatsApp o por mail (no hay backend: se abre la app
 * con el texto ya cargado). Al enviar, el editor imprime la respuesta.
 *
 * - El editor es decorativo (aria-hidden): el formulario es la fuente real.
 * - prefers-reduced-motion: sin cursor parpadeante ni entradas.
 */

/* Colores del editor (siempre oscuro, como la terminal y stack.js). */
const C = {
  bg: "surface",
  bar: "#161616",
  line: "whiteAlpha.200",
  text: "beige",
  dim: "whiteAlpha.700",
  comment: "whiteAlpha.600",
  kw: "greenSoft",
  str: "yellow",
};

const FIELDS = ["nombre", "proyecto", "plazo", "mensaje"];

/** Escapa y recorta un valor para mostrarlo como string de JS. */
const jsString = (v) => `"${v.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\s+/g, " ")}"`;

const Caret = () => (
  <MotionBox
    as="span"
    display="inline-block"
    w="0.55em"
    h="1.1em"
    ml="1px"
    verticalAlign="text-bottom"
    bg="yellow"
    animate={{ opacity: [1, 1, 0, 0] }}
    transition={{ duration: 1, repeat: Infinity, times: [0, 0.5, 0.5, 1] }}
  />
);

const CodeLine = ({ n, active, dim, children }) => (
  <Flex align="flex-start" bg={active ? "whiteAlpha.100" : "transparent"} transition="background-color 0.25s ease" opacity={dim ? 0.45 : 1}>
    <Box as="span" w={{ base: "2.2em", md: "2.8em" }} flexShrink={0} textAlign="right" pr={{ base: 2.5, md: 4 }} color={active ? C.text : "whiteAlpha.500"} userSelect="none">
      {n}
    </Box>
    <Box as="span" flex="1" minW={0} pr={3} whiteSpace="pre" overflow="hidden" textOverflow="ellipsis">
      {children}
    </Box>
  </Flex>
);

/** Línea `clave: "valor",` del body. Vacía: `undefined` apagado. */
const BodyLine = ({ n, k, value, focused, reduce }) => {
  const empty = !value;
  return (
    <CodeLine n={n} active={focused} dim={empty && !focused}>
      {"    "}
      <Text as="span" color={C.kw}>{k}</Text>
      <Text as="span" color={C.dim}>: </Text>
      {empty ? (
        <Text as="span" color={C.comment}>{focused ? '"' : "undefined"}</Text>
      ) : (
        <MotionBox
          as="span"
          key={value}
          display="inline"
          color={C.str}
          initial={reduce ? false : { opacity: 0.4 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
        >
          {jsString(value)}
        </MotionBox>
      )}
      {focused && !reduce && <Caret />}
      {focused && empty && <Text as="span" color={C.comment}>{'"'}</Text>}
      <Text as="span" color={C.dim}>,</Text>
    </CodeLine>
  );
};

/** Editor con `contacto.js`: la request que se arma con el formulario. */
const Editor = ({ values, focused, filled, sent, reduce }) => {
  const type = findType(values.proyecto);
  const timing = findTiming(values.plazo);
  const ready = filled >= 2;
  return (
    <Flex
      direction="column"
      borderRadius={{ base: "xl", md: "2xl" }}
      bg={C.bg}
      color={C.text}
      border="1px solid"
      borderColor="whiteAlpha.200"
      overflow="hidden"
      boxShadow="0 30px 80px -30px rgba(0,0,0,0.85)"
    >
      <Flex align="stretch" h={{ base: "38px", md: "42px" }} bg={C.bar} borderBottom="1px solid" borderColor={C.line}>
        <Flex gap={1.5} align="center" px={4}>
          <Box w="11px" h="11px" borderRadius="full" bg="#FF5F57" />
          <Box w="11px" h="11px" borderRadius="full" bg="yellow" />
          <Box w="11px" h="11px" borderRadius="full" bg="greenSoft" />
        </Flex>
        <Flex align="center" gap={2} px={4} bg={C.bg} borderX="1px solid" borderColor={C.line} position="relative" fontFamily="mono" fontSize="xs">
          <Box as="span" color="yellow" fontWeight="700">JS</Box>
          contacto.js
          <Box position="absolute" left={0} right={0} top={0} h="2px" bg="yellow" />
        </Flex>
        <Flex align="center" px={4} fontFamily="mono" fontSize="xs" color="whiteAlpha.600" display={{ base: "none", sm: "flex" }}>
          stack.js
        </Flex>
      </Flex>

      <Box py={{ base: 3, md: 4 }} fontFamily="mono" fontSize={{ base: "12px", md: "13px", "2xl": "14px" }} lineHeight={{ base: "1.75", md: "1.85" }}>
        <CodeLine n={1}>
          <Text as="span" color={C.comment}>{"// 04 · Contacto: completá el formulario y se arma sola"}</Text>
        </CodeLine>
        <CodeLine n={2}>{" "}</CodeLine>
        <CodeLine n={3}>
          <Text as="span" color={C.kw}>const</Text> res <Text as="span" color={C.dim}>=</Text>{" "}
          <Text as="span" color={C.kw}>await</Text> fetch<Text as="span" color={C.dim}>(</Text>
          <Text as="span" color={C.str}>{'"/contacto"'}</Text>
          <Text as="span" color={C.dim}>{", {"}</Text>
        </CodeLine>
        <CodeLine n={4}>
          {"  "}<Text as="span" color={C.kw}>method</Text><Text as="span" color={C.dim}>: </Text>
          <Text as="span" color={C.str}>{'"POST"'}</Text><Text as="span" color={C.dim}>,</Text>
        </CodeLine>
        <CodeLine n={5}>
          {"  "}<Text as="span" color={C.kw}>body</Text><Text as="span" color={C.dim}>: </Text>
          JSON.stringify<Text as="span" color={C.dim}>{"({"}</Text>
        </CodeLine>
        <BodyLine n={6} k="nombre" value={values.nombre.trim()} focused={focused === "nombre"} reduce={reduce} />
        <BodyLine n={7} k="proyecto" value={type?.code ?? ""} focused={focused === "proyecto"} reduce={reduce} />
        <BodyLine n={8} k="plazo" value={timing?.code ?? ""} focused={focused === "plazo"} reduce={reduce} />
        <BodyLine n={9} k="mensaje" value={values.mensaje.trim()} focused={focused === "mensaje"} reduce={reduce} />
        <CodeLine n={10}>{"  "}<Text as="span" color={C.dim}>{"}),"}</Text></CodeLine>
        <CodeLine n={11}><Text as="span" color={C.dim}>{"});"}</Text></CodeLine>
        <CodeLine n={12}>{" "}</CodeLine>
        <CodeLine n={13} active={Boolean(sent)} dim={!sent}>
          {sent ? (
            <MotionBox as="span" display="inline" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }}>
              <Text as="span" color="greenSoft">{"// → 201 Created"}</Text>
              <Text as="span" color={C.comment}>{` · abriendo ${sent === "whatsapp" ? "WhatsApp" : "tu mail"}…`}</Text>
            </MotionBox>
          ) : (
            <Text as="span" color={C.comment}>{"// → esperando send()"}</Text>
          )}
        </CodeLine>
      </Box>

      <Box>
        <Box h="2px" bg="whiteAlpha.200">
          <Box
            h="100%"
            bg="yellow"
            transformOrigin="0% 50%"
            transform={`scaleX(${filled / FIELDS.length})`}
            transition="transform 0.35s cubic-bezier(0.22,1,0.36,1)"
          />
        </Box>
        <Flex align="center" justify="space-between" gap={3} px={4} h={{ base: "32px", md: "34px" }} bg="green" color="beige" fontFamily="mono" fontSize={{ base: "11px", md: "xs" }}>
          <Text as="span" noOfLines={1}>
            {sent ? "✓ request enviada" : ready ? "POST /contacto · lista para enviar" : "POST /contacto · esperando datos…"}
          </Text>
          <Text as="span" flexShrink={0} color="yellow" fontWeight="700">
            {filled}/{FIELDS.length}
          </Text>
        </Flex>
      </Box>
    </Flex>
  );
};

/* ---------- Formulario ---------- */

const FieldLabel = ({ htmlFor, as = "label", k, hint, accent, muted }) => (
  <Flex as={as} htmlFor={htmlFor} align="baseline" justify="space-between" gap={3} mb={2} p={0} w="100%">
    <Text as="span" fontFamily="mono" fontSize="sm" color={accent}>
      {k}
      <Text as="span" color={muted}>:</Text>
    </Text>
    {hint && <Text as="span" fontFamily="space" fontSize="xs" color={muted}>{hint}</Text>}
  </Flex>
);

/** Grupo de opciones con radios reales (teclado nativo) y aspecto de chip. */
const Chips = ({ name, legend, options, value, onChange, onFocus, onBlur, colors }) => (
  <chakra.fieldset border="none" p={0} m={0} minW={0}>
    <FieldLabel as="legend" k={legend} accent={colors.accent} muted={colors.muted} />
    <Flex wrap="wrap" gap={2}>
      {options.map((o) => {
        const on = value === o.id;
        return (
          <chakra.label
            key={o.id}
            position="relative"
            cursor="pointer"
            sx={{
              "input:focus-visible + span": {
                outline: "2px solid",
                outlineColor: colors.ring,
                outlineOffset: "2px",
              },
            }}
          >
            <VisuallyHiddenInput
              type="radio"
              name={name}
              value={o.id}
              checked={on}
              onChange={() => onChange(o.id)}
              onFocus={onFocus}
              onBlur={onBlur}
            />
            <Flex
              as="span"
              align="center"
              gap={2}
              minH="44px"
              px={4}
              borderRadius="full"
              border="1px solid"
              borderColor={on ? "green" : colors.line}
              bg={on ? "green" : "transparent"}
              color={on ? "beige" : "inherit"}
              fontFamily="space"
              fontSize={{ base: "sm", md: "md" }}
              fontWeight="500"
              transition="background-color 0.25s ease, border-color 0.25s ease, color 0.25s ease"
              _hover={{ borderColor: on ? "green" : colors.accent }}
            >
              {on && <FiCheck aria-hidden="true" />}
              {o.label}
            </Flex>
          </chakra.label>
        );
      })}
    </Flex>
  </chakra.fieldset>
);

const inputStyles = (colors) => ({
  w: "100%",
  bg: "transparent",
  border: "none",
  borderBottom: "1px solid",
  borderColor: colors.line,
  borderRadius: 0,
  fontFamily: "space",
  fontSize: { base: "lg", md: "xl" },
  fontWeight: "500",
  py: 2,
  px: 0,
  minH: "44px",
  color: "inherit",
  transition: "border-color 0.25s ease, box-shadow 0.25s ease",
  _placeholder: { color: colors.placeholder },
  _hover: { borderColor: colors.accent },
  _focus: { outline: "none" },
  _focusVisible: { outline: "none", borderColor: colors.accent, boxShadow: `0 2px 0 0 var(--chakra-colors-${colors.accentToken})` },
});

/* ---------- Tarjeta verde: el send ---------- */

const sendBtn = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 2.5,
  minH: "52px",
  px: 6,
  borderRadius: "full",
  fontFamily: "space",
  fontWeight: "700",
  fontSize: "md",
  textDecoration: "none",
  transition: "transform 0.25s ease, background-color 0.25s ease, color 0.25s ease",
  _hover: { textDecoration: "none", transform: "translateY(-2px)" },
  _focusVisible: { outline: "2px solid", outlineColor: "yellow", outlineOffset: "3px" },
  sx: { "@media (prefers-reduced-motion: reduce)": { transition: "none", "&:hover": { transform: "none" } } },
};

const CARD_REVEAL = {
  hidden: { clipPath: "inset(100% 0% 0% 0% round 24px)" },
  show: { clipPath: "inset(0% 0% 0% 0% round 24px)" },
};

const SendCard = ({ message, subject, sent, onSend, reduce }) => (
  <MotionBox initial={reduce ? false : "hidden"} whileInView="show" viewport={{ once: true, amount: 0.1 }}>
    <MotionBox variants={CARD_REVEAL} transition={{ duration: 0.9, ease: EASE }}>
      <Box
        position="relative"
        overflow="hidden"
        borderRadius={{ base: "2xl", md: "3xl" }}
        bgGradient="radial(circle at 22% 18%, #3E7660 0%, green 55%, #1E3F31 100%)"
        color="beige"
        p={{ base: 5, md: 7 }}
      >
        <Box
          position="absolute"
          inset={0}
          opacity={0.12}
          bgImage="repeating-linear-gradient(115deg, transparent 0 38px, rgba(232,213,163,0.5) 38px 39px)"
          pointerEvents="none"
          aria-hidden="true"
        />
        <Flex position="relative" justify="space-between" align="center" fontFamily="mono" fontSize="xs" mb={4} aria-hidden="true">
          <Text as="span" color="yellow">{"send(request)"}</Text>
          <Text as="span" color="rgba(248,246,241,0.8)">{sent ? "201 ✓" : "preview"}</Text>
        </Flex>

        <Text position="relative" fontFamily="mono" fontSize="xs" letterSpacing="0.12em" textTransform="uppercase" color="rgba(248,246,241,0.85)" mb={2}>
          Así te va a llegar el mensaje
        </Text>
        <Text
          position="relative"
          fontFamily="space"
          fontSize={{ base: "md", md: "lg" }}
          lineHeight="1.5"
          fontWeight="500"
          mb={6}
        >
          “{message}”
        </Text>

        <Flex position="relative" gap={3} wrap="wrap">
          <WhatsAppButton
            as={chakra.a}
            origen="contacto"
            mensaje={message}
            onClick={() => onSend("whatsapp")}
            bg="yellow"
            color="background"
            flex={{ base: "1 1 100%", sm: "0 0 auto" }}
            {...sendBtn}
          >
            <FaWhatsapp aria-hidden="true" size={18} />
            Enviar por WhatsApp
            <VisuallyHidden> (se abre en una pestaña nueva)</VisuallyHidden>
          </WhatsAppButton>
          <chakra.a
            href={mailtoLink(subject, `${message}\n\n`)}
            onClick={() => {
              trackEmail("contacto");
              onSend("mail");
            }}
            border="1px solid"
            borderColor="rgba(248,246,241,0.6)"
            color="beige"
            flex={{ base: "1 1 100%", sm: "0 0 auto" }}
            {...sendBtn}
            _hover={{ ...sendBtn._hover, bg: "beige", color: "green" }}
          >
            <FiMail aria-hidden="true" size={18} />
            Enviar por mail
          </chakra.a>
        </Flex>

        <Box position="relative" minH="1.5em" mt={4} aria-live="polite">
          <AnimatePresence>
            {sent && (
              <MotionBox
                key={sent}
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35, ease: EASE }}
              >
                <Text fontFamily="space" fontSize="sm" color="rgba(248,246,241,0.9)">
                  ✓ {sent === "whatsapp" ? "Se abrió WhatsApp" : "Se abrió tu app de mail"} con el mensaje listo. Si no se abrió, escribime a{" "}
                  <Text as="span" color="yellow" fontWeight="600">{BRAND.email}</Text>.
                </Text>
              </MotionBox>
            )}
          </AnimatePresence>
        </Box>
      </Box>
    </MotionBox>
  </MotionBox>
);

/* ---------- Canales directos ---------- */

const DirectLinks = ({ colors }) => {
  const { copy, copied, failed } = useCopy(BRAND.email);
  const link = {
    display: "inline-flex",
    alignItems: "center",
    gap: 1.5,
    minH: "44px",
    px: 1,
    fontFamily: "mono",
    fontSize: "sm",
    color: "inherit",
    textDecoration: "none",
    borderRadius: "md",
    transition: "color 0.2s ease",
    _hover: { color: colors.accent },
    _focusVisible: { outline: "2px solid", outlineColor: colors.ring, outlineOffset: "2px" },
  };
  return (
    <Flex
      mt={{ base: 10, md: 12 }}
      pt={5}
      borderTop="1px solid"
      borderColor={colors.line}
      align={{ base: "flex-start", md: "center" }}
      direction={{ base: "column", md: "row" }}
      gap={{ base: 1, md: 6 }}
      wrap="wrap"
    >
      <Text fontFamily="mono" fontSize="sm" color={colors.muted} mr={{ md: 2 }}>
        {"// o directo:"}
      </Text>
      <chakra.button
        type="button"
        onClick={async () => {
          if (await copy()) trackEmail("contacto");
        }}
        {...link}
        cursor="pointer"
        bg="transparent"
      >
        {copied ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
        {BRAND.email}
        <Text as="span" color={colors.accent} ml={1}>{copied ? "copiado" : failed ? "no se pudo copiar" : "copiar"}</Text>
      </chakra.button>
      <VisuallyHidden aria-live="polite">{copied ? "Mail copiado al portapapeles" : ""}</VisuallyHidden>
      <Flex gap={{ base: 4, md: 5 }} wrap="wrap">
        {SOCIALS.slice(0, 3).map((s) => (
          <chakra.a
            key={s.red}
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackSocial({ red: s.red, origen: "contacto" })}
            {...link}
          >
            {s.label}
            <FiArrowUpRight aria-hidden="true" />
            <VisuallyHidden> (se abre en una pestaña nueva)</VisuallyHidden>
          </chakra.a>
        ))}
      </Flex>
    </Flex>
  );
};

/* ---------- Sección ---------- */

const ContactoA = ({ number = "04" }) => {
  const reduce = useReducedMotion();
  const [values, setValues] = useState({ nombre: "", proyecto: "", plazo: "", mensaje: "" });
  const [focused, setFocused] = useState(null);
  const [sent, setSent] = useState(null);

  const set = (k) => (v) => {
    setValues((prev) => ({ ...prev, [k]: v }));
    setSent(null);
  };

  const filled = FIELDS.filter((k) => values[k].trim()).length;
  const message = buildMessage({ nombre: values.nombre, tipo: values.proyecto, plazo: values.plazo, detalle: values.mensaje });
  const subject = buildSubject(values.proyecto);

  const colors = {
    accent: useColorModeValue("green", "yellow"),
    accentToken: useColorModeValue("green", "yellow"),
    ring: useColorModeValue("var(--chakra-colors-green)", "var(--chakra-colors-yellow)"),
    muted: useColorModeValue("blackAlpha.700", "whiteAlpha.700"),
    line: useColorModeValue("blackAlpha.400", "whiteAlpha.400"),
    placeholder: useColorModeValue("blackAlpha.500", "whiteAlpha.500"),
  };
  const focusProps = (k) => ({ onFocus: () => setFocused(k), onBlur: () => setFocused(null) });

  return (
    <MotionConfig reducedMotion="user">
      <Box as="section" id="contacto" aria-labelledby="contacto-title" px={{ base: 4, md: 12, xl: 24 }} pt={{ base: 20, md: 28 }} pb={{ base: 24, md: 32 }}>
        <Box maxW="7xl" mx="auto" px={{ base: 2, md: 0 }}>
          <Grid templateColumns={{ base: "minmax(0, 1fr)", lg: "minmax(0, 5fr) minmax(0, 6fr)" }} gap={{ base: 10, lg: 12, xl: 16 }} alignItems="start">
            {/* Formulario */}
            <MotionBox
              initial={reduce ? false : { opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, ease: EASE }}
            >
              <ContactoHeader number={number} size="md" />
              <Text fontFamily="space" fontSize={{ base: "md", md: "lg" }} color={colors.muted} mt={5} maxW="46ch">
                {LEAD}
              </Text>

              <chakra.form
                mt={{ base: 8, md: 10 }}
                display="flex"
                flexDirection="column"
                gap={{ base: 7, md: 8 }}
                aria-label="Armá tu consulta"
                noValidate
                onSubmit={(e) => e.preventDefault()}
              >
                <Box>
                  <FieldLabel htmlFor="contacto-a-nombre" k="nombre" hint="opcional" accent={colors.accent} muted={colors.muted} />
                  <chakra.input
                    id="contacto-a-nombre"
                    name="nombre"
                    autoComplete="name"
                    placeholder="¿Cómo te llamás?"
                    value={values.nombre}
                    onChange={(e) => set("nombre")(e.target.value)}
                    {...focusProps("nombre")}
                    {...inputStyles(colors)}
                  />
                </Box>
                <Chips name="contacto-a-proyecto" legend="proyecto" options={PROJECT_TYPES} value={values.proyecto} onChange={set("proyecto")} colors={colors} {...focusProps("proyecto")} />
                <Chips name="contacto-a-plazo" legend="plazo" options={TIMINGS} value={values.plazo} onChange={set("plazo")} colors={colors} {...focusProps("plazo")} />
                <Box>
                  <FieldLabel htmlFor="contacto-a-mensaje" k="mensaje" hint="opcional" accent={colors.accent} muted={colors.muted} />
                  <chakra.textarea
                    id="contacto-a-mensaje"
                    name="mensaje"
                    rows={2}
                    placeholder="Contame en una línea qué tenés en mente"
                    value={values.mensaje}
                    onChange={(e) => set("mensaje")(e.target.value)}
                    {...focusProps("mensaje")}
                    {...inputStyles(colors)}
                    resize="vertical"
                    fontSize={{ base: "md", md: "lg" }}
                  />
                </Box>
              </chakra.form>
            </MotionBox>

            {/* Request + send */}
            <Flex direction="column" gap={{ base: 4, md: 5 }} position={{ lg: "sticky" }} top={{ lg: "96px" }}>
              <MotionBox
                aria-hidden="true"
                initial={reduce ? false : { opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}
              >
                <Editor values={values} focused={focused} filled={filled} sent={sent} reduce={reduce} />
              </MotionBox>
              <SendCard message={message} subject={subject} sent={sent} onSend={setSent} reduce={reduce} />
            </Flex>
          </Grid>

          <DirectLinks colors={colors} />
        </Box>
      </Box>
    </MotionConfig>
  );
};

export default ContactoA;
