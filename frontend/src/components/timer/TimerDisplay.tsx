import { BookOpen, Layers, Pause, Play, Square } from "lucide-react";
import type { Subject, Topic } from "../../types/subject";
import { Card } from "../ui";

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
          <select
            value={selectedSubject}
            onChange={(e) => onSelectSubject(e.target.value)}
            disabled={isSessionActive}
            className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed cursor-pointer text-sm"
          >
            <option value="">Selecione uma disciplina...</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
            <Layers size={16} /> Conteúdo (opcional)
          </label>
          <select
            value={selectedTopic}
            onChange={(e) => onSelectTopic(e.target.value)}
            disabled={isSessionActive || !selectedSubject}
            className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed cursor-pointer text-sm"
          >
            <option value="">Estudo geral da matéria</option>
            {filteredTopics.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedTopic && (
        <p className="text-xs font-medium text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full mb-4">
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
              : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:shadow-lg"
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
