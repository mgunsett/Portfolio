import { useDisclosure } from "@chakra-ui/react";
import { useMemo, useState } from "react";
import { morePlayers } from "../../../data/players";
import { trackCaso } from "../../../lib/analytics";
import { ALL, FILTER_FROM } from "./constants";

/**
 * Estado común de "Más proyectos": filtro por posición y caso abierto en el
 * modal. Cada opción cambia cómo se ve el catálogo, no cómo se comporta: el
 * tracking y el PlayerCaseModal son los mismos que en la sección original.
 */
export const useMoreProjects = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState(ALL);

  const positions = useMemo(
    () => [...new Set(morePlayers.map((p) => p.player.position).filter(Boolean))],
    [],
  );

  const showFilter = morePlayers.length >= FILTER_FROM && positions.length > 1;
  const visible =
    !showFilter || filter === ALL ? morePlayers : morePlayers.filter((p) => p.player.position === filter);

  const open = (player) => {
    trackCaso({ caso: player.slug, tipo: "jugador", origen: "mas_proyectos" });
    setSelected(player);
    onOpen();
  };

  const close = () => {
    onClose();
    setSelected(null);
  };

  return {
    all: morePlayers,
    total: morePlayers.length,
    visible,
    positions,
    showFilter,
    filter,
    setFilter,
    open,
    modal: { isOpen, onClose: close, player: selected },
  };
};
