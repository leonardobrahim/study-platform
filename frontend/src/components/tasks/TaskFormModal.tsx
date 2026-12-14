import { useEffect, useState, type FormEvent } from "react";
import { topicService } from "../../services/topicService";
import type { TaskPayload } from "../../services/taskService";
import type { Subject, Topic } from "../../types/subject";
import type { Task } from "../../types/task";
import {
  dateAndTimeToIso,
  isoToDateInput,
  isoToTimeInput,
} from "../../utils/date";
import { Button, Modal } from "../ui";

interface TaskFormModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  subjects: Subject[];
  defaultSubjectId?: string;
  onClose: () => void;
  onSubmit: (payload: TaskPayload, editingId: string | null) => Promise<void>;
}

interface TaskFormState {
  title: string;
  description: string;
  due_date: string;
  due_time: string;
  estimated_duration: string;
  priority: "LOW" | "MEDIUM" | "HIGH";
  status: "PENDING" | "COMPLETED";
  subject_id: string;
  topic_id: string;
}

function getInitialForm(
  editingTask: Task | null,
  defaultSubjectId?: string,
): TaskFormState {
  if (editingTask) {
    return {
      title: editingTask.title,
      description: editingTask.description ?? "",
      due_date: isoToDateInput(editingTask.due_date),
      due_time: isoToTimeInput(editingTask.due_date),
      estimated_duration: editingTask.estimated_duration
        ? String(editingTask.estimated_duration)
        : "",
      priority: editingTask.priority,
      status: editingTask.status,
      subject_id: editingTask.subject_id ?? "",
      topic_id: editingTask.topic_id ?? "",
    };
  }
  return {
    title: "",
    description: "",
    due_date: "",
    due_time: "",
    estimated_duration: "",
    priority: "MEDIUM",
    status: "PENDING",
    subject_id: defaultSubjectId ?? "",
    topic_id: "",
  };
}

export function TaskFormModal({
  isOpen,
  editingTask,
  subjects,
  defaultSubjectId,
  onClose,
  onSubmit,
}: TaskFormModalProps) {
  const [form, setForm] = useState<TaskFormState>(() =>
    getInitialForm(editingTask, defaultSubjectId),
  );
  const [topics, setTopics] = useState<Topic[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadTopics() {
      if (!form.subject_id) {
        setTopics([]);
        return;
      }
      try {
        const data = await topicService.getTopics(form.subject_id);
        if (active) setTopics(data);
      } catch {
        if (active) setTopics([]);
      }
    }
    void loadTopics();
    return () => {
      active = false;
    };
  }, [form.subject_id]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      await onSubmit(
        {
          title: form.title,
          description: form.description || null,
          due_date: dateAndTimeToIso(form.due_date, form.due_time),
          estimated_duration: form.estimated_duration
            ? Number(form.estimated_duration)
            : null,
          priority: form.priority,
          status: form.status,
          subject_id: form.subject_id || null,
          topic_id: form.topic_id || null,
        },
        editingTask?.id ?? null,
      );
      onClose();
    } catch {
      setError("Não foi possível salvar. Verifique os dados e tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingTask ? "Editar Tarefa" : "Nova Tarefa"}
    >
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Título
          </label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
            placeholder="Ex: Lista de exercícios SQL"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Descrição
          </label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={2}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Disciplina
          </label>
          <select
            value={form.subject_id}
            onChange={(e) =>
              setForm({ ...form, subject_id: e.target.value, topic_id: "" })
            }
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
          >
            <option value="">Nenhuma</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Conteúdo
          </label>
          <select
            value={form.topic_id}
            onChange={(e) => setForm({ ...form, topic_id: e.target.value })}
            disabled={!form.subject_id}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed"
          >
            <option value="">Nenhum</option>
            {topics.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Prazo
            </label>
            <input
              type="date"
              value={form.due_date}
              onChange={(e) => setForm({ ...form, due_date: e.target.value })}
              className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Horário (opcional)
            </label>
            <input
              type="time"
              value={form.due_time}
              disabled={!form.due_date}
              onChange={(e) => setForm({ ...form, due_time: e.target.value })}
              className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Duração (min)
            </label>
            <input
              type="number"
              min={1}
              value={form.estimated_duration}
              onChange={(e) =>
                setForm({ ...form, estimated_duration: e.target.value })
              }
              className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
              placeholder="Ex: 60"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Prioridade
            </label>
            <select
              value={form.priority}
              onChange={(e) =>
                setForm({
                  ...form,
                  priority: e.target.value as TaskFormState["priority"],
                })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
            >
              <option value="LOW">Baixa</option>
              <option value="MEDIUM">Média</option>
              <option value="HIGH">Alta</option>
            </select>
          </div>

          {editingTask && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as TaskFormState["status"],
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
              >
                <option value="PENDING">Pendente</option>
                <option value="COMPLETED">Concluída</option>
              </select>
            </div>
          )}
        </div>

        <Button type="submit" isLoading={saving} className="w-full">
          {saving
            ? "Salvando..."
            : editingTask
              ? "Salvar alterações"
              : "Criar tarefa"}
        </Button>
      </form>
    </Modal>
  );
}
