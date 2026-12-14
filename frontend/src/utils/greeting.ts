import type { HeatmapDay } from "../types/dashboard";

/**
 * Dias consecutivos estudando, contados até hoje.
 * Se hoje ainda não tem estudo, a sequência segue válida até o fim do dia.
 */
export function computeStudyStreak(days: HeatmapDay[]): number {
  if (days.length === 0) return 0;

  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  let index = sorted.length - 1;

  if (sorted[index].time_seconds === 0) {
    index -= 1;
  }

  let streak = 0;
  while (index >= 0 && sorted[index].time_seconds > 0) {
    streak += 1;
    index -= 1;
  }
  return streak;
}

export function getGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

export function formatLongDate(date: Date = new Date()): string {
  const text = date.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return text.charAt(0).toUpperCase() + text.slice(1);
}
