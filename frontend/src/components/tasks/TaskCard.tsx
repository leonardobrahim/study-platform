import {
  AlertCircle,
  Calendar,
  CheckCircle,
  Circle,
  Pencil,
  Trash2,
} from "lucide-react";
import type { Task } from "../../types/task";
import { getSubjectColor } from "../../utils/subjectColors";
import { Badge } from "../ui";

interface TaskCardProps {
  task: Task;
  onToggleStatus: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
}

function PriorityBadge({ priority }: { priority: Task["priority"] }) {
  switch (priority) {
    case "HIGH":
      return (
        <Badge variant="danger">
          <AlertCircle size={13} /> Alta
        </Badge>
      );
    case "MEDIUM":
      return <Badge variant="warning">Média</Badge>;
    case "LOW":
      return <Badge variant="info">Baixa</Badge>;
  }
}

export function TaskCard({
  task,
  onToggleStatus,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const isCompleted = task.status === "COMPLETED";
  const subjectColor = task.subject ? getSubjectColor(task.subject.color) : null;

  return (
    <div
      className={`w-full flex items-start gap-4 p-4 rounded-xl border transition-all group ${
        isCompleted
          ? "bg-gray-50 border-gray-200 opacity-75 hover:opacity-100 hover:bg-gray-100"
          : "bg-white border-gray-200 shadow-sm hover:border-indigo-300 hover:shadow-md"
      }`}
    >
      <button
        type="button"
        onClick={() => onToggleStatus(task)}
        className="shrink-0 mt-1 text-gray-400 transition-colors cursor-pointer"
        aria-label={isCompleted ? "Marcar como pendente" : "Concluir tarefa"}
      >
        {isCompleted ? (
          <CheckCircle
            className="text-green-500 group-hover:text-green-600"
            size={24}
          />
        ) : (
          <Circle className="group-hover:text-indigo-500" size={24} />
        )}
      </button>

      <button
        type="button"
        onClick={() => onToggleStatus(task)}
        className="flex-1 text-left cursor-pointer min-w-0"
      >
        <div className="flex flex-wrap items-center gap-2.5 mb-1">
          <p
            className={`font-bold text-lg transition-colors ${
              isCompleted
                ? "text-gray-500 line-through"
                : "text-gray-900 group-hover:text-indigo-700"
            }`}
          >
            {task.title}
          </p>
          {!isCompleted && <PriorityBadge priority={task.priority} />}
          {task.subject && subjectColor && (
            <span
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-md border"
              style={{
                backgroundColor: `${subjectColor}15`,
                borderColor: `${subjectColor}40`,
                color: subjectColor,
              }}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: subjectColor }}
              />
              {task.subject.name}
            </span>
          )}
        </div>

        {task.description && (
          <p
            className={`text-sm mb-3 ${
              isCompleted ? "text-gray-400" : "text-gray-600"
            }`}
          >
            {task.description}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-gray-500">
          {task.due_date && (
            <span className="flex items-center gap-1">
              <Calendar size={14} />
              Prazo: {new Date(task.due_date).toLocaleDateString("pt-BR")}
            </span>
          )}
          {task.estimated_duration && (
            <span className="bg-gray-100 px-2 py-1 rounded">
              ⏱ {task.estimated_duration} min
            </span>
          )}
        </div>
      </button>

      <div className="flex flex-col items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => onEdit(task)}
          className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
          title="Editar tarefa"
        >
          <Pencil size={18} />
        </button>
        <button
          type="button"
          onClick={() => onDelete(task.id)}
          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
          title="Excluir tarefa"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
}
