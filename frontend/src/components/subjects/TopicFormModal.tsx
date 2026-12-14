import { useState, type FormEvent } from "react";
import type { Topic } from "../../types/subject";
import { Button, Modal } from "../ui";

export interface TopicFormValues {
  name: string;
  description: string | null;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
}

interface TopicFormModalProps {
  isOpen: boolean;
  editingTopic: Topic | null;
  onClose: () => void;
  onSubmit: (values: TopicFormValues, editingId: string | null) => Promise<void>;
}

interface TopicFormState {
  name: string;
  description: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
}

function getInitialForm(editingTopic: Topic | null): TopicFormState {
  if (editingTopic) {
    return {
      name: editingTopic.name,
      description: editingTopic.description ?? "",
      difficulty: editingTopic.difficulty,
      status: editingTopic.status,
    };
  }
  return {
    name: "",
    description: "",
    difficulty: "MEDIUM",
    status: "NOT_STARTED",
  };
}

export function TopicFormModal({
  isOpen,
  editingTopic,
  onClose,
  onSubmit,
}: TopicFormModalProps) {
  const [form, setForm] = useState<TopicFormState>(() =>
    getInitialForm(editingTopic),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      await onSubmit(
        {
          name: form.name,
          description: form.description || null,
          difficulty: form.difficulty,
          status: form.status,
        },
        editingTopic?.id ?? null,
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
      title={editingTopic ? "Editar Conteúdo" : "Novo Conteúdo"}
    >
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nome
          </label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
            placeholder="Ex: Normalização"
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Dificuldade
            </label>
            <select
              value={form.difficulty}
              onChange={(e) =>
                setForm({
                  ...form,
                  difficulty: e.target.value as TopicFormState["difficulty"],
                })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
            >
              <option value="EASY">Fácil</option>
              <option value="MEDIUM">Médio</option>
              <option value="HARD">Difícil</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              value={form.status}
              onChange={(e) =>
                setForm({
                  ...form,
                  status: e.target.value as TopicFormState["status"],
                })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
            >
              <option value="NOT_STARTED">Não iniciado</option>
              <option value="IN_PROGRESS">Em andamento</option>
              <option value="COMPLETED">Concluído</option>
            </select>
          </div>
        </div>

        <Button type="submit" isLoading={saving} className="w-full">
          {saving
            ? "Salvando..."
            : editingTopic
              ? "Salvar alterações"
              : "Criar conteúdo"}
        </Button>
      </form>
    </Modal>
  );
}
