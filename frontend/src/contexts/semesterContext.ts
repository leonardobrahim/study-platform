import { createContext } from "react";
import type { Semester } from "../types/semester";

export interface SemesterContextData {
  semesters: Semester[];
  activeSemesterId: string | null;
  activeSemester: Semester | null;
  loading: boolean;
  setActiveSemesterId: (id: string | null) => void;
  refreshSemesters: () => Promise<void>;
  openManageModal: () => void;
}

export const SemesterContext = createContext<SemesterContextData | undefined>(
  undefined,
);
