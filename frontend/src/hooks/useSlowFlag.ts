import { useEffect, useState } from "react";

/**
 * Retorna true quando `active` permanece verdadeiro por mais de `delayMs`.
 * Útil para avisar que o servidor gratuito pode estar acordando.
 */
export function useSlowFlag(active: boolean, delayMs = 4000): boolean {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!active) return;
    const timeoutId = setTimeout(() => setSlow(true), delayMs);
    return () => {
      clearTimeout(timeoutId);
      setSlow(false);
    };
  }, [active, delayMs]);

  return active && slow;
}
