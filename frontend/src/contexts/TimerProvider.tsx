import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import axios from "axios";
import { TimerContext } from "./timerContext";
import { sessionService } from "../services/sessionService";
import { subjectService } from "../services/subjectService";
import { topicService } from "../services/topicService";
import type { Subject, Topic } from "../types/subject";
import { useToast } from "../hooks/useToast";

const TIMER_STORAGE_KEY = "@StudyPlatform:timerState";

interface PersistedTimerState {
  sessionId: string | null;
  subjectId: string;
  topicId: string;
  isRunning: boolean;
  startedAtMs: number | null;
  accumulatedSeconds: number;
}

const DEFAULT_PERSISTED: PersistedTimerState = {
  sessionId: null,
  subjectId: "",
  topicId: "",
  isRunning: false,
  startedAtMs: null,
  accumulatedSeconds: 0,
};

function readPersistedState(): PersistedTimerState {
  try {
    const raw = localStorage.getItem(TIMER_STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw) as Partial<PersistedTimerState>;
    return {
      sessionId: parsed.sessionId ?? null,
      subjectId: parsed.subjectId ?? "",
      topicId: parsed.topicId ?? "",
      isRunning: Boolean(parsed.isRunning),
      startedAtMs:
        typeof parsed.startedAtMs === "number" ? parsed.startedAtMs : null,
      accumulatedSeconds:
        typeof parsed.accumulatedSeconds === "number"
          ? parsed.accumulatedSeconds
          : 0,
    };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

function writePersistedState(state: PersistedTimerState) {
  if (!state.sessionId && !state.isRunning && state.accumulatedSeconds === 0) {
    localStorage.removeItem(TIMER_STORAGE_KEY);
    return;
  }
  localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(state));
}

function extractErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError(error)) return fallback;
  const detail = error.response?.data?.detail as
    | string
    | Array<{ msg?: string }>
    | undefined;
  if (Array.isArray(detail)) {
    return (
      detail.map((item) => item.msg).filter(Boolean).join("; ") || fallback
    );
  }
  return detail || fallback;
}

export function TimerProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [timerState, setTimerState] = useState<PersistedTimerState>(() =>
    readPersistedState(),
  );
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const updateTimerState = useCallback(
    (
      updater:
        | PersistedTimerState
        | ((prev: PersistedTimerState) => PersistedTimerState),
    ) => {
      setTimerState((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        writePersistedState(next);
        return next;
      });
    },
    [],
  );

  const refreshCatalog = useCallback(async () => {
    try {
      const [subjectsData, topicsData] = await Promise.all([
        subjectService.getSubjects(),
        topicService.getTopics(),
      ]);
      setSubjects(subjectsData);
      setTopics(topicsData);
    } catch {
      // handled gracefully
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [subjectsData, topicsData, activeSessions] = await Promise.all([
          subjectService.getSubjects(),
          topicService.getTopics(),
          sessionService.getSessions(true),
        ]);
        if (!active) return;
        setSubjects(subjectsData);
        setTopics(topicsData);

        const activeSession = activeSessions[0];
        if (activeSession) {
          setTimerState((prev) => {
            if (prev.sessionId === activeSession.id) {
              return prev;
            }
            const restored: PersistedTimerState = {
              sessionId: activeSession.id,
              subjectId: activeSession.subject_id,
              topicId: activeSession.topic_id ?? "",
              isRunning: true,
              startedAtMs: new Date(activeSession.start_time).getTime(),
              accumulatedSeconds: 0,
            };
            writePersistedState(restored);
            return restored;
          });
        } else {
          setTimerState((prev) => {
            if (prev.sessionId) {
              writePersistedState(DEFAULT_PERSISTED);
              return DEFAULT_PERSISTED;
            }
            return prev;
          });
        }
      } catch {
        // ignore startup restore errors
      }
    }
    void init();

    const handleUpdated = () => {
      void refreshCatalog();
    };
    window.addEventListener("studyapp:data-updated", handleUpdated);
    return () => {
      active = false;
      window.removeEventListener("studyapp:data-updated", handleUpdated);
    };
  }, [refreshCatalog]);

  useEffect(() => {
    if (!timerState.isRunning) return;
    const interval = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, [timerState.isRunning]);

  const elapsedSeconds = useMemo(() => {
    if (!timerState.isRunning || timerState.startedAtMs === null) {
      return timerState.accumulatedSeconds;
    }
    const delta = Math.max(
      0,
      Math.floor((nowMs - timerState.startedAtMs) / 1000),
    );
    return timerState.accumulatedSeconds + delta;
  }, [timerState, nowMs]);

  const setSelectedSubjectId = useCallback(
    (id: string) => {
      updateTimerState((prev) => {
        if (prev.sessionId || prev.isRunning || prev.accumulatedSeconds > 0) {
          return prev;
        }
        return { ...prev, subjectId: id, topicId: "" };
      });
    },
    [updateTimerState],
  );

  const setSelectedTopicId = useCallback(
    (id: string) => {
      updateTimerState((prev) => {
        if (prev.sessionId || prev.isRunning || prev.accumulatedSeconds > 0) {
          return prev;
        }
        return { ...prev, topicId: id };
      });
    },
    [updateTimerState],
  );

  const startTimer = useCallback(
    async (subjectId?: string, topicId?: string | null): Promise<boolean> => {
      if (timerState.sessionId) {
        toast.warning(
          "Você já tem uma sessão ativa. Pause ou finalize-a antes de iniciar outra.",
        );
        return false;
      }

      const targetSubjectId = subjectId ?? timerState.subjectId;
      const targetTopicId =
        topicId !== undefined ? (topicId ?? "") : timerState.topicId;

      if (!targetSubjectId) {
        toast.warning("Por favor, selecione uma disciplina antes de iniciar.");
        return false;
      }

      try {
        const session = await sessionService.startSession({
          subject_id: targetSubjectId,
          topic_id: targetTopicId || null,
        });
        const now = Date.now();
        setNowMs(now);
        updateTimerState({
          sessionId: session.id,
          subjectId: targetSubjectId,
          topicId: targetTopicId,
          isRunning: true,
          startedAtMs: now,
          accumulatedSeconds: 0,
        });
        return true;
      } catch (error) {
        toast.error(
          extractErrorMessage(
            error,
            "Erro ao iniciar sessão de estudo no servidor.",
          ),
        );
        return false;
      }
    },
    [timerState.sessionId, timerState.subjectId, timerState.topicId, toast, updateTimerState],
  );

  const pauseTimer = useCallback(() => {
    const currentNow = Date.now();
    setNowMs(currentNow);
    updateTimerState((prev) => {
      if (!prev.isRunning) return prev;
      const delta =
        prev.startedAtMs !== null
          ? Math.max(0, Math.floor((currentNow - prev.startedAtMs) / 1000))
          : 0;
      return {
        ...prev,
        isRunning: false,
        startedAtMs: null,
        accumulatedSeconds: prev.accumulatedSeconds + delta,
      };
    });
  }, [updateTimerState]);

  const resumeTimer = useCallback(() => {
    const now = Date.now();
    setNowMs(now);
    updateTimerState((prev) => {
      if (prev.isRunning || !prev.sessionId) return prev;
      return {
        ...prev,
        isRunning: true,
        startedAtMs: now,
      };
    });
  }, [updateTimerState]);

  const toggleTimer = useCallback(async () => {
    if (!timerState.sessionId) {
      await startTimer();
      return;
    }
    if (timerState.isRunning) {
      pauseTimer();
    } else {
      resumeTimer();
    }
  }, [timerState.sessionId, timerState.isRunning, startTimer, pauseTimer, resumeTimer]);

  const finishTimer = useCallback(
    async (notes?: string): Promise<boolean> => {
      if (!timerState.sessionId) return false;

      const currentNow = Date.now();
      const totalSeconds =
        timerState.isRunning && timerState.startedAtMs !== null
          ? timerState.accumulatedSeconds +
            Math.max(0, Math.floor((currentNow - timerState.startedAtMs) / 1000))
          : timerState.accumulatedSeconds;

      try {
        await sessionService.finishSession(timerState.sessionId, {
          duration: Math.max(1, totalSeconds),
          notes: notes || null,
        });
        const hadTopic = Boolean(timerState.topicId);
        updateTimerState(DEFAULT_PERSISTED);
        window.dispatchEvent(new CustomEvent("studyapp:data-updated"));
        toast.success(
          hadTopic
            ? "Sessão salva e próxima revisão agendada!"
            : "Sessão concluída e salva com sucesso!",
        );
        return true;
      } catch (error) {
        toast.error(
          extractErrorMessage(error, "Erro ao finalizar a sessão de estudo."),
        );
        return false;
      }
    },
    [timerState, toast, updateTimerState],
  );

  const activeSubject = useMemo(
    () => subjects.find((s) => s.id === timerState.subjectId) ?? null,
    [subjects, timerState.subjectId],
  );

  const activeTopic = useMemo(
    () => topics.find((t) => t.id === timerState.topicId) ?? null,
    [topics, timerState.topicId],
  );

  const value = useMemo(
    () => ({
      subjects,
      topics,
      selectedSubjectId: timerState.subjectId,
      selectedTopicId: timerState.topicId,
      setSelectedSubjectId,
      setSelectedTopicId,
      elapsedSeconds,
      isRunning: timerState.isRunning,
      isActive: Boolean(timerState.sessionId),
      sessionId: timerState.sessionId,
      activeSubject,
      activeTopic,
      startTimer,
      pauseTimer,
      resumeTimer,
      toggleTimer,
      finishTimer,
      refreshCatalog,
    }),
    [
      subjects,
      topics,
      timerState.subjectId,
      timerState.topicId,
      timerState.isRunning,
      timerState.sessionId,
      setSelectedSubjectId,
      setSelectedTopicId,
      elapsedSeconds,
      activeSubject,
      activeTopic,
      startTimer,
      pauseTimer,
      resumeTimer,
      toggleTimer,
      finishTimer,
      refreshCatalog,
    ],
  );

  return (
    <TimerContext.Provider value={value}>{children}</TimerContext.Provider>
  );
}
