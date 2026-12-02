import { Box, Button, Flex, Image, Stack, Text } from "@chakra-ui/react";
import { ExternalLinkIcon } from "@chakra-ui/icons";
import { trackLandingExterna } from "../../lib/analytics";

/** Barra con los colores del kit. */
export const KitSwatch = ({ kit, h = "4px" }) => (
  <Flex h={h} w="100%" borderRadius="full" overflow="hidden">
    <Box flex={2} bg={kit.base} />
    <Box flex={1} bg={kit.accent} />
    <Box flex={1} bg={kit.trim} />
  </Flex>
);

/**
 * Ficha de un club: club + jugadores + botón a la web de cada uno.
 * Se usa en el popover desktop y en el bottom sheet mobile.
 */
const ClubCard = ({ club, dark = true, origen = "hero_camisetas" }) => (
  <Stack spacing={3}>
    <Box>
      <KitSwatch kit={club.kit} />
      <Flex mt={3} align="center" gap={3}>
        {club.crest && (
          <Image
            src={club.crest}
            alt={`Escudo de ${club.name}`}
            boxSize="36px"
            objectFit="contain"
            flexShrink={0}
            onError={(e) => { e.currentTarget.style.display = "none"; }}
          />
        )}
        <Box minW={0}>
          <Text fontWeight="bold" fontSize="lg" lineHeight="1.1" noOfLines={1}>
            {club.name}
          </Text>
          <Text fontSize="10px" letterSpacing="0.2em" textTransform="uppercase" opacity={0.6}>
            {club.country}
          </Text>
        </Box>
      </Flex>
    </Box>

    <Stack spacing={1.5} maxH="280px" overflowY="auto" pr={1}>
      {club.players.map((p) => (
        <Flex
          key={p.slug}
          align="center"
          gap={3}
          pl={3}
          pr={1.5}
          py={1.5}
          borderRadius="lg"
          bg={dark ? "whiteAlpha.50" : "blackAlpha.50"}
        >
          <Text flex={1} minW={0} fontSize="sm" fontWeight="semibold" noOfLines={1}>
            {p.player.name}
          </Text>
          <Button
            as="a"
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            size="xs"
            h="28px"
            px={3}
            borderRadius="md"
            bg={dark ? "yellow" : "green"}
            color={dark ? "black" : "beige"}
            rightIcon={<ExternalLinkIcon />}
            _hover={{ opacity: 0.9, transform: "translateY(-1px)" }}
            onClick={() =>
              trackLandingExterna({ caso: p.slug, tipo: "landing", url_destino: p.url, origen })
            }
          >
            Ver web
          </Button>
        </Flex>
      ))}
    </Stack>
  </Stack>
);

export default ClubCard;
