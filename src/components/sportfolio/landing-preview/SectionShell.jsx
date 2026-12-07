import { Box } from "@chakra-ui/react";
import { MotionBox } from "../../ui/Motion";
import SectionDivider from "../../ui/SectionDivider";
import SectionHeader from "../../ui/SectionHeader";

/**
 * Marco común de las tres opciones: mismo divisor, mismo encabezado "01" y
 * mismo ancla #preview que la sección original, para que el resto de la
 * página (navbar, scroll a secciones) no note la diferencia.
 */
const SectionShell = ({ subtitle, children, headerAside, maxW = "6xl", sectionProps }) => (
  <Box id="preview" position="relative">
    <SectionDivider mt={10} mb={12} />
    <Box as="section" py={{ base: 16, md: 24 }} px={{ base: 6, md: 12, lg: 24 }} {...sectionProps}>
      <Box maxW={maxW} mx="auto">
        <MotionBox
          display={{ base: "block", lg: headerAside ? "flex" : "block" }}
          alignItems="flex-end"
          justifyContent="space-between"
          gap={12}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <Box maxW="2xl">
            <SectionHeader
              number="01"
              title={
                <>
                  Así se ve
                  <br />
                  una landing
                </>
              }
              subtitle={subtitle}
            />
          </Box>
          {headerAside}
        </MotionBox>
        {children}
      </Box>
    </Box>
  </Box>
);

export default SectionShell;
