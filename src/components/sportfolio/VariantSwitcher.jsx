import { Box, Button, Flex, Text } from "@chakra-ui/react";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";

/**
 * Comparador temporal de variantes: una fila por parámetro (HERO y SECCIÓN 01).
 * Aparece cuando la URL trae `?preview=`. Cada fila cambia solo su parámetro y
 * conserva el resto, así elegir un hero no pisa la sección y viceversa.
 *
 * Reemplaza visualmente a HeroSwitcher mientras está activo (los dos irían en
 * el mismo lugar); HeroSwitcher sigue intacto para cuando solo hay `?hero=`.
 */
const ROWS = [
  {
    param: "hero",
    label: "Hero",
    short: "Hero",
    options: [
      { id: "original", label: "Original", short: "Orig." },
      { id: "a", label: "A · Vestuario vivo", short: "A" },
      { id: "b", label: "B · Foco", short: "B" },
    ],
  },
  {
    param: "preview",
    label: "Sección 01",
    short: "01",
    options: [
      { id: "original", label: "Vitrina (publicada)", short: "Pub." },
      { id: "a", label: "A · Recorrido", short: "A" },
      { id: "b", label: "B · En vivo", short: "B" },
      { id: "c", label: "C · Anatomía", short: "C" },
      { id: "d", label: "D · Despiece", short: "D" },
    ],
  },
  {
    param: "destacados",
    label: "Destacados",
    short: "02",
    options: [
      { id: "original", label: "Original", short: "Orig." },
      { id: "a", label: "A · Cartas", short: "A" },
      { id: "b", label: "B · Pizarra", short: "B" },
      { id: "c", label: "C · Pasillo", short: "C" },
      { id: "d", label: "D · Abanico", short: "D" },
      { id: "e", label: "E · Taquillas", short: "E" },
    ],
  },
  {
    param: "partners",
    label: "Partners",
    short: "P",
    options: [
      { id: "original", label: "Original", short: "Orig." },
      { id: "a", label: "A · Cartel LED", short: "A" },
      { id: "b", label: "B · Alianza", short: "B" },
      { id: "c", label: "C · Credencial", short: "C" },
    ],
  },
  {
    param: "servicio",
    label: "Desarrollo",
    short: "03",
    options: [
      { id: "original", label: "Original", short: "Orig." },
      { id: "a", label: "A · En obra", short: "A" },
      { id: "b", label: "B · Charla", short: "B" },
      { id: "c", label: "C · Jugada", short: "C" },
    ],
  },
  {
    param: "proyectos",
    label: "Más proyectos",
    short: "04",
    options: [
      { id: "original", label: "Original", short: "Orig." },
      { id: "a", label: "A · Planilla", short: "A" },
      { id: "b", label: "B · Mural", short: "B" },
      { id: "c", label: "C · Álbum", short: "C" },
    ],
  },
  {
    param: "planes",
    label: "Planes",
    short: "05",
    options: [
      { id: "original", label: "Original", short: "Orig." },
      { id: "a", label: "A · Tabla", short: "A" },
      { id: "b", label: "B · Escalera", short: "B" },
      { id: "c", label: "C · Mostrador", short: "C" },
    ],
  },
  {
    param: "contacto",
    label: "Contacto",
    short: "06",
    options: [
      { id: "original", label: "Original", short: "Orig." },
      { id: "a", label: "A · Borrador", short: "A" },
      { id: "b", label: "B · Fichaje", short: "B" },
      { id: "c", label: "C · Mano a mano", short: "C" },
    ],
  },
  {
    param: "footer",
    label: "Footer",
    short: "Pie",
    options: [
      { id: "original", label: "Original", short: "Orig." },
      { id: "a", label: "A · Túnel", short: "A" },
      { id: "b", label: "B · Colofón", short: "B" },
      { id: "c", label: "C · Línea de fondo", short: "C" },
    ],
  },
];

const VariantSwitcher = () => {
  const [params, setParams] = useSearchParams();
  // Plegable: con nueve filas tapa el final de la página (el footer).
  const [open, setOpen] = useState(true);
  if (!["preview", "destacados", "partners", "servicio", "proyectos", "planes", "contacto", "footer"].some((p) => params.has(p))) return null;

  const choose = (param, id) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set(param, id);
        return next;
      },
      { replace: true, preventScrollReset: true }
    );

  return (
    <Box
      data-variant-switcher=""
      position="fixed"
      bottom={4}
      left={{ base: 3, md: "50%" }}
      transform={{ base: "none", md: "translateX(-50%)" }}
      zIndex={1350}
      p={1.5}
      borderRadius="2xl"
      bg="rgba(17,17,17,0.92)"
      border="1px solid"
      borderColor="whiteAlpha.300"
      boxShadow="0 10px 30px rgba(0,0,0,0.5)"
      sx={{ backdropFilter: "blur(10px)" }}
    >
      <Flex justify="flex-end" mb={open ? 1 : 0}>
        <Button
          size="xs"
          h="32px"
          minW="44px"
          px={3}
          borderRadius="full"
          bg="transparent"
          color="whiteAlpha.800"
          fontSize="10px"
          letterSpacing="0.2em"
          textTransform="uppercase"
          _hover={{ bg: "whiteAlpha.200" }}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Ocultar ▾" : "Variantes ▴"}
        </Button>
      </Flex>
      {open && ROWS.map((row) => {
        const current = params.get(row.param) || "original";
        return (
          <Flex key={row.param} align="center" gap={1} role="group" aria-label={`Variante de ${row.label}`}>
            <Text
              fontSize="10px"
              letterSpacing="0.2em"
              textTransform="uppercase"
              color="whiteAlpha.700"
              w={{ base: "44px", md: "96px" }}
              pl={2}
              flexShrink={0}
            >
              <Box as="span" display={{ base: "none", md: "inline" }}>
                {row.label}
              </Box>
              <Box as="span" display={{ base: "inline", md: "none" }}>
                {row.short}
              </Box>
            </Text>
            {row.options.map((o) => {
              const on = current === o.id;
              return (
                <Button
                  key={o.id}
                  size="sm"
                  minW="44px"
                  h="36px"
                  borderRadius="full"
                  bg={on ? "yellow" : "transparent"}
                  color={on ? "black" : "beige"}
                  _hover={{ bg: on ? "yellow" : "whiteAlpha.200" }}
                  aria-pressed={on}
                  aria-label={o.label}
                  onClick={() => choose(row.param, o.id)}
                >
                  <Box as="span" display={{ base: "none", md: "inline" }}>
                    {o.label}
                  </Box>
                  <Box as="span" display={{ base: "inline", md: "none" }}>
                    {o.short}
                  </Box>
                </Button>
              );
            })}
          </Flex>
        );
      })}
    </Box>
  );
};

export default VariantSwitcher;
