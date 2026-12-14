import { CalendarCheck2 } from "lucide-react";
import type { HeatmapDay } from "../../types/dashboard";
import { formatTimeShort } from "../../utils/date";
import { Card } from "../ui";

interface StudyHeatmapCardProps {
  days: HeatmapDay[];
}

const LEVEL_CLASSES: Record<number, string> = {
  0: "bg-gray-100 border-gray-200",
  1: "bg-indigo-200 border-indigo-200",
  2: "bg-indigo-400 border-indigo-400",
  3: "bg-indigo-600 border-indigo-600",
  4: "bg-indigo-800 border-indigo-800",
};

export function StudyHeatmapCard({ days }: StudyHeatmapCardProps) {
  if (days.length === 0) return null;

  const weeks: HeatmapDay[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  const activeDaysCount = days.filter((d) => d.time_seconds > 0).length;

  return (
    <Card className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CalendarCheck2 className="text-indigo-600" size={20} />
          <div>
            <h3 className="text-lg font-bold text-gray-900">
              Consistência de Estudos (Últimos 90 dias)
            </h3>
            <p className="text-xs text-gray-500">
              {activeDaysCount}{" "}
              {activeDaysCount === 1 ? "dia ativo" : "dias ativos"} registrados no
              período.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
          <span>Menos</span>
          {[0, 1, 2, 3, 4].map((lvl) => (
            <span
              key={lvl}
              className={`w-3 h-3 rounded-sm border ${LEVEL_CLASSES[lvl]}`}
            />
          ))}
          <span>Mais</span>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="inline-flex gap-1.5 min-w-max">
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-1.5">
              {week.map((day) => {
                const formattedDate = new Date(
                  `${day.date}T12:00:00`,
                ).toLocaleDateString("pt-BR");
                const label =
                  day.time_seconds > 0
                    ? `${formattedDate}: ${formatTimeShort(day.time_seconds)}`
                    : `${formattedDate}: sem estudo registrado`;

                return (
                  <div
                    key={day.date}
                    title={label}
                    aria-label={label}
                    className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-[3px] border transition-transform hover:scale-110 ${
                      LEVEL_CLASSES[day.level] ?? LEVEL_CLASSES[0]
                    }`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
