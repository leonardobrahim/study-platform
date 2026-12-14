import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Clock, History, PlusCircle, Timer as TimerIcon } from "lucide-react";
import { sessionService } from "../services/sessionService";
import type { StudySession } from "../types/session";
import { useToast } from "../hooks/useToast";
import { useSemester } from "../hooks/useSemester";
import { useTimer } from "../hooks/useTimer";
import { Button, Card, PageSkeleton } from "../components/ui";
import { TimerDisplay } from "../components/timer/TimerDisplay";
import {
  ManualSessionModal,
  type ManualSessionPayload,
} from "../components/timer/ManualSessionModal";
import { SessionHistoryList } from "../components/timer/SessionHistoryList";

function formatTotalDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  if (hours === 0) return `${minutes}min`;
  return `${hours}h${minutes > 0 ? ` ${minutes}min` : ""}`;
}

export function Focus() {
  const toast = useToast();
  const { activeSemesterId } = useSemester();
  const {
    subjects: allSubjects,
    topics,
    selectedSubjectId,
    selectedTopicId,
    setSelectedSubjectId,
    setSelectedTopicId,
    elapsedSeconds,
    isRunning,
    isActive: isSessionActive,
    toggleTimer,
    finishTimer,
  } = useTimer();

  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") === "history" ? "history" : "timer";

  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [loading, setLoading] = useState(true);
  const [showManualModal, setShowManualModal] = useState(false);

  const visibleSubjects = activeSemesterId
    ? allSubjects.filter((s) => s.semester_id === activeSemesterId)
    : allSubjects;

  useEffect(() => {
    let active = true;
    async function loadSessions() {
      try {
        const data = await sessionService.getSessions();
        if (active) setSessions(data);
      } catch {
        if (active) toast.error("Não foi possível carregar o histórico.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadSessions();

    const handleUpdated = () => {
      void loadSessions();
    };
    window.addEventListener("studyapp:data-updated", handleUpdated);
    return () => {
      active = false;
      window.removeEventListener("studyapp:data-updated", handleUpdated);
    };
  }, [toast]);

  async function refreshSessions() {
    try {
      const data = await sessionService.getSessions();
      setSessions(data);
    } catch {
      // ignore
    }
  }

  async function handleSaveManual(payload: ManualSessionPayload) {
    await sessionService.createManualSession(payload);
    toast.success("Sessão registrada manualmente com sucesso!");
    await refreshSessions();
  }

  async function handleDeleteSession(id: string) {
    if (!confirm("Tem certeza que deseja excluir esta sessão?")) return;
    try {
      await sessionService.deleteSession(id);
      setSessions((prev) => prev.filter((s) => s.id !== id));
      toast.success("Sessão excluída.");
    } catch {
      toast.error("Não foi possível excluir a sessão.");
    }
  }

  const finishedSessions = sessions.filter((s) => s.end_time && s.duration);
  const totalSeconds = finishedSessions.reduce(
    (sum, s) => sum + (s.duration ?? 0),
    0,
  );

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <PageSkeleton cards={2} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <Card className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Foco</h1>
          <p className="text-gray-500">
            Hora de focar: o cronômetro te acompanha em qualquer tela do app.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex items-center gap-2 bg-brand-50 text-brand-700 font-bold px-3.5 py-2 rounded-lg text-sm">
            <Clock size={16} />
            {formatTotalDuration(totalSeconds)} estudadas
          </div>
          <Button
            variant="secondary"
            onClick={() => setShowManualModal(true)}
            className="text-brand-600 bg-brand-50 hover:bg-brand-100 border-brand-100"
          >
            <PlusCircle size={18} />
            Registrar Manual
          </Button>
        </div>
      </Card>

      <div className="inline-flex bg-white p-1 rounded-2xl shadow-card ring-1 ring-gray-900/5">
        <button
          type="button"
          onClick={() => setSearchParams({})}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === "timer"
              ? "bg-brand-600 text-white"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          <TimerIcon size={16} />
          Cronômetro
        </button>
        <button
          type="button"
          onClick={() => setSearchParams({ tab: "history" })}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === "history"
              ? "bg-brand-600 text-white"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          <History size={16} />
          Histórico ({finishedSessions.length})
        </button>
      </div>

      {activeTab === "timer" ? (
        <div className="space-y-8">
          <TimerDisplay
            subjects={visibleSubjects.length > 0 ? visibleSubjects : allSubjects}
            topics={topics}
            selectedSubject={selectedSubjectId}
            selectedTopic={selectedTopicId}
            onSelectSubject={setSelectedSubjectId}
            onSelectTopic={setSelectedTopicId}
            time={elapsedSeconds}
            isRunning={isRunning}
            isSessionActive={isSessionActive}
            onToggleTimer={() => void toggleTimer()}
            onFinish={() => void finishTimer()}
          />

          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-base font-bold text-gray-900">
                Sessões Recentes
              </h2>
              {finishedSessions.length > 5 && (
                <button
                  type="button"
                  onClick={() => setSearchParams({ tab: "history" })}
                  className="text-xs font-semibold text-brand-600 hover:underline cursor-pointer"
                >
                  Ver histórico completo
                </button>
              )}
            </div>
            <SessionHistoryList
              sessions={sessions}
              subjects={allSubjects}
              topics={topics}
              limit={5}
            />
          </div>
        </div>
      ) : (
        <SessionHistoryList
          sessions={sessions}
          subjects={allSubjects}
          topics={topics}
          onDeleteSession={(id) => void handleDeleteSession(id)}
        />
      )}

      {showManualModal && (
        <ManualSessionModal
          isOpen={showManualModal}
          subjects={allSubjects}
          onClose={() => setShowManualModal(false)}
          onSubmit={handleSaveManual}
        />
      )}
    </div>
  );
}
