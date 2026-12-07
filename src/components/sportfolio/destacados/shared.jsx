import { Box, Image } from "@chakra-ui/react";
import { MotionBox } from "../../ui/Motion";
import SectionDivider from "../../ui/SectionDivider";
import SectionHeader from "../../ui/SectionHeader";
import PhoneFrame, { ISLAND_SAFE_TOP } from "../../mockups/PhoneFrame";

/** Marco de la sección: mismo id (#casos), divisor y encabezado "02". */
export const DestacadosShell = ({ subtitle, children, aside, maxW = "6xl", modal }) => (
  <Box id="casos" position="relative" overflowX="clip">
    <SectionDivider mt={10} mb={12} />
    <Box as="section" py={{ base: 16, md: 24 }} px={{ base: 6, md: 12, lg: 24 }}>
      <Box maxW={maxW} mx="auto">
        <MotionBox
          display={{ base: "block", lg: aside ? "flex" : "block" }}
          alignItems="flex-end"
          justifyContent="space-between"
          gap={12}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <SectionHeader number="02" title="Destacados" subtitle={subtitle} />
          {aside}
        </MotionBox>
        {children}
      </Box>
    </Box>
    {modal}
  </Box>
);

/** Celular con la portada mobile real de la landing (sin scroll). */
export const CoverPhone = ({ player, w = "220px", ...rest }) => (
  <PhoneFrame maxW="none" w={w} {...rest}>
    <Image
      src={player.cover}
      alt={`Portada mobile de la landing de ${player.info.name}`}
      position="absolute"
      top={`${ISLAND_SAFE_TOP}px`}
      left={0}
      w="100%"
      h={`calc(100% - ${ISLAND_SAFE_TOP}px)`}
      objectFit="cover"
      objectPosition="top"
      loading="lazy"
      draggable={false}
    />
  </PhoneFrame>
);
