import { Grid, Text } from "@chakra-ui/react";
import { MotionBox } from "../../ui/Motion";
import { EASE } from "./perfilContent";
import { T } from "./terminalTheme";

/** Bloque de salida que aparece cuando termina de tipearse el comando. */
export const Out = ({ delay = 0, children, ...props }) => (
  <MotionBox
    initial={{ opacity: 0, y: 6 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, ease: EASE, delay }}
    {...props}
  >
    {children}
  </MotionBox>
);

/** Fila clave/valor. */
export const Row = ({ k, children }) => (
  <Grid templateColumns={{ base: "1fr", sm: "8.5rem 1fr" }} columnGap={4} rowGap={0.5} py={1.5} borderTop="1px dashed" borderColor={T.line}>
    <Text fontFamily="mono" fontSize="sm" color={T.key}>{k}</Text>
    <Text fontFamily="space" fontSize={{ base: "md", md: "lg" }} color={T.text} fontWeight="500">{children}</Text>
  </Grid>
);

/** Fragmento de texto coloreado. */
export const J = ({ children, c = T.text }) => <Text as="span" color={c}>{children}</Text>;
