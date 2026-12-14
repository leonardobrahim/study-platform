import { Link, useLocation } from "react-router-dom";
import { Pause, Play, Square } from "lucide-react";
import { useTimer } from "../../hooks/useTimer";
import { getSubjectColor } from "../../utils/subjectColors";

function formatClock(totalSeconds: number): string {
  const h = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
  const m = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
  const s = String(totalSeconds % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

export function MiniTimerPlayer() {
  const location = useLocation();
  const {
    isActive,
    isRunning,
    elapsedSeconds,
    activeSubject,
    activeTopic,
    pauseTimer,
    resumeTimer,
    finishTimer,
  } = useTimer();

  if (!isActive || location.pathname === "/focus") {
    return null;
  }

  const color = getSubjectColor(activeSubject?.color);

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-72 md:right-auto md:max-w-md z-40 bg-white/95 backdrop-blur ring-1 ring-gray-900/10 shadow-pop rounded-2xl p-3 flex items-center justify-between gap-3">
      <Link
        to="/focus"
        className="flex items-center gap-3 min-w-0 flex-1 group"
        title="Abrir tela de Foco"
      >
        <div
          className="w-3 h-10 rounded-full shrink-0"
          style={{ backgroundColor: color }}
        />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-gray-900 text-base">
              {formatClock(elapsedSeconds)}
            </span>
            <span
              className={`w-2 h-2 rounded-full ${
                isRunning ? "bg-green-500 animate-pulse" : "bg-amber-400"
              }`}
            />
          </div>
          <p className="text-xs font-semibold text-gray-700 truncate group-hover:text-brand-600">
            {activeSubject?.name ?? "Sessão de Estudo"}
            {activeTopic ? ` • ${activeTopic.name}` : ""}
          </p>
        </div>
      </Link>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => (isRunning ? pauseTimer() : resumeTimer())}
          className={`p-2 rounded-xl transition-colors cursor-pointer ${
            isRunning
              ? "bg-amber-100 text-amber-700 hover:bg-amber-200"
              : "bg-brand-600 text-white hover:bg-brand-700"
          }`}
          title={isRunning ? "Pausar" : "Retomar"}
          aria-label={isRunning ? "Pausar cronômetro" : "Retomar cronômetro"}
        >
          {isRunning ? <Pause size={16} /> : <Play size={16} />}
        </button>

        <button
          type="button"
          onClick={() => void finishTimer()}
          className="p-2 rounded-xl bg-green-100 text-green-700 hover:bg-green-200 transition-colors cursor-pointer"
          title="Finalizar e salvar sessão"
          aria-label="Finalizar sessão"
        >
          <Square size={16} />
        </button>
      </div>
    </div>
  );
}
