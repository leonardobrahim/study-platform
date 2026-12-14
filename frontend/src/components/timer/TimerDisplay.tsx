import { BookOpen, Layers, Pause, Play, Square } from "lucide-react";
import type { Subject, Topic } from "../../types/subject";
import { getSubjectColor } from "../../utils/subjectColors";
import { Card, Select } from "../ui";

interface TimerDisplayProps {
  subjects: Subject[];
  topics: Topic[];
  selectedSubject: string;
  selectedTopic: string;
  onSelectSubject: (subjectId: string) => void;
  onSelectTopic: (topicId: string) => void;
  time: number;
  isRunning: boolean;
  isSessionActive: boolean;
  onToggleTimer: () => void;
  onFinish: () => void;
}

function formatTime(totalSeconds: number): string {
  const h = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
  const m = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
  const s = String(totalSeconds % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

export function TimerDisplay({
  subjects,
  topics,
  selectedSubject,
  selectedTopic,
  onSelectSubject,
  onSelectTopic,
  time,
  isRunning,
  isSessionActive,
  onToggleTimer,
  onFinish,
}: TimerDisplayProps) {
  const filteredTopics = topics.filter((t) => t.subject_id === selectedSubject);

  return (
    <Card className="p-6 sm:p-10 rounded-2xl text-center flex flex-col items-center">
      <div className="w-full max-w-lg mb-8 grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
            <BookOpen size={16} /> Disciplina *
          </label>
          <Select
            value={selectedSubject}
            onChange={onSelectSubject}
            disabled={isSessionActive}
            sheetTitle="Selecione uma disciplina"
            placeholder="Selecione uma disciplina..."
            options={subjects.map((subject) => ({
              value: subject.id,
              label: subject.name,
              dotColor: getSubjectColor(subject.color),
            }))}
          />
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
            <Layers size={16} /> Conteúdo (opcional)
          </label>
          <Select
            value={selectedTopic}
            onChange={onSelectTopic}
            disabled={isSessionActive || !selectedSubject}
            sheetTitle="Selecione um conteúdo"
            placeholder="Estudo geral da matéria"
            options={[
              { value: "", label: "Estudo geral da matéria" },
              ...filteredTopics.map((topic) => ({
                value: topic.id,
                label: topic.name,
              })),
            ]}
          />
        </div>
      </div>

      {selectedTopic && (
        <p className="text-xs font-medium text-brand-600 bg-brand-50 px-3 py-1 rounded-full mb-4">
          Ao finalizar, uma revisão espaçada será agendada automaticamente para este conteúdo.
        </p>
      )}

      <div className="text-6xl sm:text-7xl md:text-8xl font-bold text-gray-800 font-mono tracking-wider mb-8 sm:mb-10 select-none">
        {formatTime(time)}
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
        <button
          type="button"
          onClick={onToggleTimer}
          className={`flex items-center justify-center gap-2 px-8 py-4 rounded-full font-bold text-lg transition-all cursor-pointer w-full sm:w-auto ${
            isRunning
              ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200"
              : "bg-brand-600 text-white hover:bg-brand-700 shadow-md hover:shadow-lg"
          }`}
        >
          {isRunning ? (
            <>
              <Pause size={24} className="shrink-0" /> Pausar
            </>
          ) : (
            <>
              <Play size={24} className="shrink-0" />{" "}
              {isSessionActive ? "Continuar" : "Iniciar"}
            </>
          )}
        </button>

        {isSessionActive && (
          <button
            type="button"
            onClick={onFinish}
            className="flex items-center justify-center gap-2 px-8 py-4 rounded-full font-bold text-lg bg-green-100 text-green-700 hover:bg-green-200 transition-all cursor-pointer w-full sm:w-auto"
          >
            <Square size={24} className="shrink-0" /> Finalizar
          </button>
        )}
      </div>
    </Card>
  );
}
