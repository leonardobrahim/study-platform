import type { Task } from "../../types/task";
import { TaskCard } from "./TaskCard";

interface TaskSectionProps {
  title: string;
  tasks: Task[];
  colorClass: string;
  onToggleStatus: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
}

export function TaskSection({
  title,
  tasks,
  colorClass,
  onToggleStatus,
  onEdit,
  onDelete,
}: TaskSectionProps) {
  if (tasks.length === 0) return null;

  return (
    <div className="mb-8 last:mb-0">
      <h2 className={`text-lg font-bold mb-4 ${colorClass}`}>
        {title} ({tasks.length})
      </h2>
      <div className="space-y-3">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onToggleStatus={onToggleStatus}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
}
