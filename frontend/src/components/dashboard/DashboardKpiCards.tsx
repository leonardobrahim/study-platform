import { CalendarCheck, CheckSquare, Clock, TrendingUp } from "lucide-react";
import type { ReactNode } from "react";
import type { DashboardData } from "../../types/dashboard";
import { formatTimeShort } from "../../utils/date";
import { Card } from "../ui";

interface DashboardKpiCardsProps {
  data: DashboardData;
}

interface KpiProps {
  icon: ReactNode;
  tone: string;
  label: string;
  children: ReactNode;
}

function Kpi({ icon, tone, label, children }: KpiProps) {
  return (
    <Card className="flex items-center gap-4">
      <div className={`p-3.5 rounded-2xl shrink-0 ${tone}`}>{icon}</div>
      <div className="min-w-0">
        <p className="text-sm text-gray-500 font-medium">{label}</p>
        <div className="text-2xl font-extrabold text-gray-900 font-display">
          {children}
        </div>
      </div>
    </Card>
  );
}

export function DashboardKpiCards({ data }: DashboardKpiCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
      <Kpi
        icon={<Clock className="w-7 h-7" />}
        tone="bg-brand-100 text-brand-700"
        label="Tempo estudado"
      >
        {formatTimeShort(data.total_time_studied_seconds)}
      </Kpi>

      <Kpi
        icon={<CheckSquare className="w-7 h-7" />}
        tone="bg-accent-100 text-accent-700"
        label="Tarefas pendentes"
      >
        {data.pending_tasks_count}
      </Kpi>

      <Kpi
        icon={<TrendingUp className="w-7 h-7" />}
        tone="bg-sky-100 text-sky-700"
        label="Conteúdo concluído"
      >
        {data.overall_progress_percentage}%
      </Kpi>

      <Kpi
        icon={<CalendarCheck className="w-7 h-7" />}
        tone="bg-rose-100 text-rose-700"
        label="Revisões para hoje"
      >
        <span className="flex items-end gap-2">
          {data.reviews_summary.pending_today}
          {data.reviews_summary.overdue > 0 && (
            <span className="text-xs text-rose-600 font-semibold mb-1 font-sans">
              +{data.reviews_summary.overdue} atrasadas
            </span>
          )}
        </span>
      </Kpi>
    </div>
  );
}
