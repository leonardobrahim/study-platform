import { Link } from "react-router-dom";
import { Calendar, CheckSquare, History } from "lucide-react";
import type { SessionSummary, TaskSummary } from "../../types/dashboard";
import { formatTimeShort } from "../../utils/date";
import { Card } from "../ui";

interface DashboardListsProps {
  nextTasks: TaskSummary[];
  recentSessions: SessionSummary[];
}

export function DashboardLists({
  nextTasks,
  recentSessions,
}: DashboardListsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <CheckSquare className="text-indigo-600" size={20} />
            <h3 className="text-lg font-bold text-gray-900">Próximas Tarefas</h3>
          </div>
          <Link
            to="/tasks"
            className="text-xs font-semibold text-indigo-600 hover:underline"
          >
            Ver todas
          </Link>
        </div>

        {nextTasks.length === 0 ? (
          <p className="text-sm text-gray-500">Nenhuma tarefa pendente.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {nextTasks.map((task) => (
              <li
                key={task.id}
                className="py-3 flex items-center justify-between gap-3"
              >
                <span className="text-sm font-medium text-gray-800 truncate">
                  {task.title}
                </span>
                {task.due_date && (
                  <span className="inline-flex items-center gap-1 text-xs text-gray-500 shrink-0">
                    <Calendar size={13} />
                    {new Date(task.due_date).toLocaleDateString("pt-BR")}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <History className="text-indigo-600" size={20} />
            <h3 className="text-lg font-bold text-gray-900">
              Sessões Recentes
            </h3>
          </div>
          <Link
            to="/focus?tab=history"
            className="text-xs font-semibold text-indigo-600 hover:underline"
          >
            Ver histórico
          </Link>
        </div>

        {recentSessions.length === 0 ? (
          <p className="text-sm text-gray-500">
            Nenhuma sessão registrada ainda.
          </p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {recentSessions.map((session) => (
              <li
                key={session.id}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    {session.subject_name}
                  </p>
                  <p className="text-xs text-gray-400">
                    {new Date(session.start_time).toLocaleDateString("pt-BR")}
                  </p>
                </div>
                <span className="text-sm font-bold text-indigo-600 shrink-0">
                  {session.duration
                    ? formatTimeShort(session.duration)
                    : "Em andamento"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
