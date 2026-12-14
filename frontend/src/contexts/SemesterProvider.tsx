import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { SemesterContext } from "./semesterContext";
import { semesterService } from "../services/semesterService";
import type { Semester } from "../types/semester";
import { ManageSemestersModal } from "../components/semesters/ManageSemestersModal";

const ACTIVE_SEMESTER_STORAGE_KEY = "@StudyPlatform:activeSemesterId";

interface SemesterProviderProps {
  children: ReactNode;
}

function resolveInitialSemesterId(
  list: Semester[],
  storedId: string | null,
): string | null {
  if (storedId === "ALL") return null;
  if (storedId && list.some((s) => s.id === storedId)) {
    return storedId;
  }
  const firstActive = list.find((s) => s.status === "ACTIVE");
  return firstActive?.id ?? list[0]?.id ?? null;
}

export function SemesterProvider({ children }: SemesterProviderProps) {
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [activeSemesterId, setActiveSemesterIdState] = useState<string | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [isManageOpen, setIsManageOpen] = useState(false);

  const applySemesterList = useCallback((data: Semester[]) => {
    setSemesters(data);
    const stored = localStorage.getItem(ACTIVE_SEMESTER_STORAGE_KEY);
    setActiveSemesterIdState((prev) => {
      if (prev && data.some((s) => s.id === prev)) return prev;
      return resolveInitialSemesterId(data, stored);
    });
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await semesterService.getSemesters();
        if (active) applySemesterList(data);
      } catch {
        // Ignore silently; pages handle fallback
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [applySemesterList]);

  const refreshSemesters = useCallback(async () => {
    const data = await semesterService.getSemesters();
    applySemesterList(data);
  }, [applySemesterList]);

  const setActiveSemesterId = useCallback((id: string | null) => {
    setActiveSemesterIdState(id);
    if (id === null) {
      localStorage.setItem(ACTIVE_SEMESTER_STORAGE_KEY, "ALL");
    } else {
      localStorage.setItem(ACTIVE_SEMESTER_STORAGE_KEY, id);
    }
  }, []);

  const handleSemestersChange = useCallback(
    (next: Semester[]) => {
      applySemesterList(next);
    },
    [applySemesterList],
  );

  const activeSemester = useMemo(
    () => semesters.find((s) => s.id === activeSemesterId) ?? null,
    [semesters, activeSemesterId],
  );

  const value = useMemo(
    () => ({
      semesters,
      activeSemesterId,
      activeSemester,
      loading,
      setActiveSemesterId,
      refreshSemesters,
      openManageModal: () => setIsManageOpen(true),
    }),
    [
      semesters,
      activeSemesterId,
      activeSemester,
      loading,
      setActiveSemesterId,
      refreshSemesters,
    ],
  );

  return (
    <SemesterContext.Provider value={value}>
      {children}
      {isManageOpen && (
        <ManageSemestersModal
          isOpen={isManageOpen}
          semesters={semesters}
          onClose={() => setIsManageOpen(false)}
          onSemestersChange={handleSemestersChange}
        />
      )}
    </SemesterContext.Provider>
  );
}
