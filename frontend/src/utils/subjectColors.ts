export interface SubjectColorOption {
  label: string;
  hex: string;
}

export const DEFAULT_SUBJECT_COLOR = "#0f766e";

export const SUBJECT_COLOR_PALETTE: SubjectColorOption[] = [
  { label: "Petróleo", hex: "#0f766e" },
  { label: "Azul", hex: "#0284c7" },
  { label: "Índigo", hex: "#4f46e5" },
  { label: "Violeta", hex: "#7c3aed" },
  { label: "Rosa", hex: "#db2777" },
  { label: "Coral", hex: "#e11d48" },
  { label: "Laranja", hex: "#ea580c" },
  { label: "Âmbar", hex: "#d97706" },
  { label: "Lima", hex: "#65a30d" },
  { label: "Grafite", hex: "#475569" },
];

export function getSubjectColor(color?: string | null): string {
  return color && color.trim() ? color : DEFAULT_SUBJECT_COLOR;
}
