export interface SubjectColorOption {
  label: string;
  hex: string;
}

export const DEFAULT_SUBJECT_COLOR = "#4f46e5";

export const SUBJECT_COLOR_PALETTE: SubjectColorOption[] = [
  { label: "Índigo", hex: "#4f46e5" },
  { label: "Azul", hex: "#0ea5e9" },
  { label: "Esmeralda", hex: "#10b981" },
  { label: "Âmbar", hex: "#f59e0b" },
  { label: "Rosa", hex: "#f43f5e" },
  { label: "Violeta", hex: "#8b5cf6" },
  { label: "Laranja", hex: "#f97316" },
  { label: "Ciano", hex: "#06b6d4" },
  { label: "Lima", hex: "#84cc16" },
  { label: "Grafite", hex: "#475569" },
];

export function getSubjectColor(color?: string | null): string {
  return color && color.trim() ? color : DEFAULT_SUBJECT_COLOR;
}
