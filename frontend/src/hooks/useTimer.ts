import { useContext } from "react";
import { TimerContext } from "../contexts/timerContext";

export function useTimer() {
  const context = useContext(TimerContext);
  if (!context) {
    throw new Error("useTimer deve ser usado dentro de um TimerProvider");
  }
  return context;
}
