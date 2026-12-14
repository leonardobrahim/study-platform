import { useState } from "react";
import { Clock, PlusCircle } from "lucide-react";
import { sessionService } from "../services/sessionService";
import { useToast } from "../hooks/useToast";
import { useTimer } from "../hooks/useTimer";
import { Button, Card } from "../components/ui";
import { TimerDisplay } from "../components/timer/TimerDisplay";
import {
  ManualSessionModal,
  type ManualSessionPayload,
} from "../components/timer/ManualSessionModal";

export function Timer() {
  const toast = useToast();
  const {
    subjects,
    topics,
    selectedSubjectId,
    selectedTopicId,
    setSelectedSubjectId,
    setSelectedTopicId,
    elapsedSeconds,
    isRunning,
    isActive,
    toggleTimer,
    finishTimer,
  } = useTimer();

  const [showManualModal, setShowManualModal] = useState(false);

  async function handleSaveManual(payload: ManualSessionPayload) {
    await sessionService.createManualSession(payload);
    window.dispatchEvent(new CustomEvent("studyapp:data-updated"));
    toast.success("Sessão registrada manualmente com sucesso!");
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <Card className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Timer de Estudos</h1>
          <p className="text-gray-500">
            Concentre-se, acompanhe seu tempo e evolua.
          </p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <Button
            variant="secondary"
            onClick={() => setShowManualModal(true)}
            className="text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border-indigo-100"
          >
            <PlusCircle size={18} />
            Registrar Manualmente
          </Button>
          <div className="bg-indigo-100 p-3 rounded-full text-indigo-600">
            <Clock size={24} />
          </div>
        </div>
      </Card>

      <TimerDisplay
        subjects={subjects}
        topics={topics}
        selectedSubject={selectedSubjectId}
        selectedTopic={selectedTopicId}
        onSelectSubject={setSelectedSubjectId}
        onSelectTopic={setSelectedTopicId}
        time={elapsedSeconds}
        isRunning={isRunning}
        isSessionActive={isActive}
        onToggleTimer={() => void toggleTimer()}
        onFinish={() => void finishTimer()}
      />

      {showManualModal && (
        <ManualSessionModal
          isOpen={showManualModal}
          subjects={subjects}
          onClose={() => setShowManualModal(false)}
          onSubmit={handleSaveManual}
        />
      )}
    </div>
  );
}
