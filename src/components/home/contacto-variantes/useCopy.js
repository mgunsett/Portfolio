import { useCallback, useEffect, useRef, useState } from "react";

/** Copia con la API moderna y, si no está (http, permisos), con el textarea de siempre. */
const writeText = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }
};

/**
 * Copiar al portapapeles con estado para el feedback: `copied` vuelve a false
 * después de `timeout` ms. `failed` avisa si el navegador no dejó copiar.
 */
export const useCopy = (text, timeout = 2200) => {
  const [state, setState] = useState("idle");
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = useCallback(async () => {
    const ok = await writeText(text);
    setState(ok ? "copied" : "failed");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), timeout);
    return ok;
  }, [text, timeout]);

  return { copy, copied: state === "copied", failed: state === "failed" };
};
