import { CalendarCheck, CheckSquare, Clock, TrendingUp } from "lucide-react";
import type { DashboardData } from "../../types/dashboard";
import { formatTimeShort } from "../../utils/date";
import { Card } from "../ui";

interface DashboardKpiCardsProps {
  data: DashboardData;
}

export function DashboardKpiCards({ data }: DashboardKpiCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <Card className="flex items-center gap-4">
        <div className="bg-indigo-100 p-4 rounded-lg">
          <Clock className="w-8 h-8 text-indigo-600" />
        </div>
        <div>
          <p className="text-sm text-gray-500 font-medium">Tempo Estudado</p>
          <h2 className="text-2xl font-bold text-gray-900">
            {formatTimeShort(data.total_time_studied_seconds)}
          </h2>
        </div>
      </Card>

      <Card className="flex items-center gap-4">
        <div className="bg-green-100 p-4 rounded-lg">
          <CheckSquare className="w-8 h-8 text-green-600" />
        </div>
        <div>
          <p className="text-sm text-gray-500 font-medium">Tarefas Pendentes</p>
          <h2 className="text-2xl font-bold text-gray-900">
            {data.pending_tasks_count}
          </h2>
        </div>
      </Card>

      <Card className="flex items-center gap-4">
        <div className="bg-purple-100 p-4 rounded-lg">
          <TrendingUp className="w-8 h-8 text-purple-600" />
        </div>
        <div>
          <p className="text-sm text-gray-500 font-medium">Progresso Geral</p>
          <h2 className="text-2xl font-bold text-gray-900">
            {data.overall_progress_percentage}%
          </h2>
        </div>
      </Card>

      <Card className="flex items-center gap-4">
        <div className="bg-orange-100 p-4 rounded-lg">
          <CalendarCheck className="w-8 h-8 text-orange-600" />
        </div>
        <div>
          <p className="text-sm text-gray-500 font-medium">Revisões para Hoje</p>
          <h2 className="text-2xl font-bold text-gray-900 flex items-end gap-2">
            {data.reviews_summary.pending_today}
            {data.reviews_summary.overdue > 0 && (
              <span className="text-xs text-red-500 font-semibold mb-1">
                +{data.reviews_summary.overdue} atrasadas
              </span>
            )}
          </h2>
        </div>
      </Card>
    </div>
  );
}
