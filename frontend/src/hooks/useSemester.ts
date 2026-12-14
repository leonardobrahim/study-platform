import { useContext } from "react";
import { SemesterContext } from "../contexts/semesterContext";

export function useSemester() {
  const context = useContext(SemesterContext);
  if (!context) {
    throw new Error("useSemester deve ser usado dentro de um SemesterProvider");
  }
  return context;
}
