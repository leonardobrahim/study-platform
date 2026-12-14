import { useEffect, useState } from "react";
import { CheckSquare, Plus } from "lucide-react";
import { taskService, type TaskPayload } from "../services/taskService";
import { subjectService } from "../services/subjectService";
import type { Task } from "../types/task";
import type { Subject } from "../types/subject";
import { useToast } from "../hooks/useToast";
import { Button, Card, EmptyState, PageSkeleton } from "../components/ui";
import { ActivityTabs } from "../components/ui/ActivityTabs";
import { TaskSection } from "../components/tasks/TaskSection";
import { TaskFormModal } from "../components/tasks/TaskFormModal";

export function Tasks() {
  const toast = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    let active = true;
    async function run() {
      try {
        const [tasksData, subjectsData] = await Promise.all([
          taskService.getTasks(),
          subjectService.getSubjects(),
        ]);
        if (!active) return;
        setTasks(tasksData);
        setSubjects(subjectsData);
      } catch {
        if (active) {
          toast.error("Não foi possível carregar suas tarefas.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void run();
    const handleUpdated = () => {
      void run();
    };
    window.addEventListener("studyapp:data-updated", handleUpdated);
    return () => {
      active = false;
      window.removeEventListener("studyapp:data-updated", handleUpdated);
    };
  }, [toast]);

  async function toggleTaskStatus(task: Task) {
    const newStatus = task.status === "COMPLETED" ? "PENDING" : "COMPLETED";
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: newStatus } : t)),
    );
    try {
      await taskService.updateTask(task.id, { status: newStatus });
    } catch {
      toast.error("Não foi possível atualizar a tarefa.");
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, status: task.status } : t)),
      );
    }
  }

  async function handleDeleteTask(taskId: string) {
    if (!confirm("Tem certeza que deseja excluir esta tarefa?")) return;
    try {
      await taskService.deleteTask(taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      toast.success("Tarefa excluída com sucesso.");
    } catch {
      toast.error("Não foi possível excluir a tarefa.");
    }
  }

  function openCreateModal() {
    setEditingTask(null);
    setShowModal(true);
  }

  function openEditModal(task: Task) {
    setEditingTask(task);
    setShowModal(true);
  }

  async function handleSubmit(payload: TaskPayload, editingId: string | null) {
    if (editingId) {
      const updated = await taskService.updateTask(editingId, payload);
      setTasks((prev) => prev.map((t) => (t.id === editingId ? updated : t)));
      toast.success("Tarefa atualizada com sucesso.");
    } else {
      const created = await taskService.createTask(payload);
      setTasks((prev) => [created, ...prev]);
      toast.success("Tarefa criada com sucesso.");
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <PageSkeleton cards={4} />
      </div>
    );
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const overdueTasks = tasks.filter((t) => {
    if (t.status === "COMPLETED" || !t.due_date) return false;
    const dueDate = new Date(t.due_date);
    dueDate.setHours(0, 0, 0, 0);
    return dueDate < today;
  });

  const todayTasks = tasks.filter((t) => {
    if (t.status === "COMPLETED" || !t.due_date) return false;
    const dueDate = new Date(t.due_date);
    dueDate.setHours(0, 0, 0, 0);
    return dueDate.getTime() === today.getTime();
  });

  const upcomingTasks = tasks.filter((t) => {
    if (t.status === "COMPLETED") return false;
    if (!t.due_date) return true;
    const dueDate = new Date(t.due_date);
    dueDate.setHours(0, 0, 0, 0);
    return dueDate > today;
  });

  const completedTasks = tasks.filter((t) => t.status === "COMPLETED");

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tarefas</h1>
          <p className="text-gray-500">
            Acompanhe seus exercícios, trabalhos e metas de estudo.
          </p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus size={18} />
          Nova Tarefa
        </Button>
      </Card>

      <ActivityTabs />

      <div>
        {tasks.length === 0 ? (
          <EmptyState
            icon={<CheckSquare size={24} />}
            title="Nenhuma tarefa cadastrada"
            description="Crie sua primeira tarefa para acompanhar exercícios, entregas e prazos."
            action={
              <Button onClick={openCreateModal}>
                <Plus size={18} />
                Nova Tarefa
              </Button>
            }
          />
        ) : (
          <>
            <TaskSection
              title="Atrasadas"
              tasks={overdueTasks}
              colorClass="text-red-600"
              onToggleStatus={toggleTaskStatus}
              onEdit={openEditModal}
              onDelete={handleDeleteTask}
            />
            <TaskSection
              title="Hoje"
              tasks={todayTasks}
              colorClass="text-indigo-600"
              onToggleStatus={toggleTaskStatus}
              onEdit={openEditModal}
              onDelete={handleDeleteTask}
            />
            <TaskSection
              title="Próximas"
              tasks={upcomingTasks}
              colorClass="text-gray-800"
              onToggleStatus={toggleTaskStatus}
              onEdit={openEditModal}
              onDelete={handleDeleteTask}
            />
            <TaskSection
              title="Concluídas"
              tasks={completedTasks}
              colorClass="text-green-600"
              onToggleStatus={toggleTaskStatus}
              onEdit={openEditModal}
              onDelete={handleDeleteTask}
            />
          </>
        )}
      </div>

      {showModal && (
        <TaskFormModal
          key={editingTask?.id ?? "new-task"}
          isOpen={showModal}
          editingTask={editingTask}
          subjects={subjects}
          onClose={() => setShowModal(false)}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}
