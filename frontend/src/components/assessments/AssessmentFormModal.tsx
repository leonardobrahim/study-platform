import { useEffect, useState, type FormEvent } from "react";
import { topicService } from "../../services/topicService";
import type { Assessment } from "../../types/assessment";
import type { Subject, Topic } from "../../types/subject";
import {
  dateAndTimeToIso,
  isoToDateInput,
  isoToTimeInput,
} from "../../utils/date";
import { Button, Modal } from "../ui";

export interface AssessmentFormPayload {
  title: string;
  type: "PROVA" | "TRABALHO";
  date: string | null;
  weight: number;
  grade: number | null;
  subject_id: string;
  topic_ids: string[];
}

interface AssessmentFormModalProps {
  isOpen: boolean;
  editingAssessment: Assessment | null;
  subjects: Subject[];
  defaultSubjectId?: string;
  onClose: () => void;
  onSubmit: (
    payload: AssessmentFormPayload,
    editingId: string | null,
  ) => Promise<void>;
}

interface AssessmentFormState {
  title: string;
  type: "PROVA" | "TRABALHO";
  date: string;
  time: string;
  weight: string;
  grade: string;
  subject_id: string;
  topic_ids: string[];
}

function getInitialForm(
  editingAssessment: Assessment | null,
  defaultSubjectId?: string,
): AssessmentFormState {
  if (editingAssessment) {
    return {
      title: editingAssessment.title,
      type: editingAssessment.type,
      date: isoToDateInput(editingAssessment.date),
      time: isoToTimeInput(editingAssessment.date),
      weight: String(editingAssessment.weight ?? 1),
      grade:
        editingAssessment.grade !== null && editingAssessment.grade !== undefined
          ? String(editingAssessment.grade)
          : "",
      subject_id: editingAssessment.subject_id,
      topic_ids: editingAssessment.topics.map((t) => t.id),
    };
  }
  return {
    title: "",
    type: "PROVA",
    date: "",
    time: "",
    weight: "1",
    grade: "",
    subject_id: defaultSubjectId ?? "",
    topic_ids: [],
  };
}

export function AssessmentFormModal({
  isOpen,
  editingAssessment,
  subjects,
  defaultSubjectId,
  onClose,
  onSubmit,
}: AssessmentFormModalProps) {
  const [form, setForm] = useState<AssessmentFormState>(() =>
    getInitialForm(editingAssessment, defaultSubjectId),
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

  function toggleTopicSelection(topicId: string) {
    setForm((prev) => ({
      ...prev,
      topic_ids: prev.topic_ids.includes(topicId)
        ? prev.topic_ids.filter((id) => id !== topicId)
        : [...prev.topic_ids, topicId],
    }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const parsedWeight = Number(form.weight);
    if (!parsedWeight || parsedWeight <= 0) {
      setError("O peso deve ser maior que zero.");
      return;
    }

    setSaving(true);
    try {
      await onSubmit(
        {
          title: form.title,
          type: form.type,
          date: dateAndTimeToIso(form.date, form.time),
          weight: parsedWeight,
          grade: form.grade.trim() !== "" ? Number(form.grade) : null,
          subject_id: form.subject_id,
          topic_ids: form.topic_ids,
        },
        editingAssessment?.id ?? null,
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
      title={editingAssessment ? "Editar Avaliação" : "Nova Avaliação"}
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
            placeholder="Ex: Prova 1"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tipo
            </label>
            <select
              value={form.type}
              onChange={(e) =>
                setForm({
                  ...form,
                  type: e.target.value as AssessmentFormState["type"],
                })
              }
              className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
            >
              <option value="PROVA">Prova</option>
              <option value="TRABALHO">Trabalho</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Data
            </label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Horário (opcional)
            </label>
            <input
              type="time"
              value={form.time}
              disabled={!form.date}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
              className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Peso
            </label>
            <input
              type="number"
              step="0.1"
              min="0.1"
              required
              value={form.weight}
              onChange={(e) => setForm({ ...form, weight: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
              placeholder="Ex: 2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nota obtida (opcional)
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="100"
              value={form.grade}
              onChange={(e) => setForm({ ...form, grade: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
              placeholder="Deixe vazio se ainda não saiu"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Disciplina
          </label>
          <select
            required
            disabled={Boolean(editingAssessment)}
            value={form.subject_id}
            onChange={(e) =>
              setForm({ ...form, subject_id: e.target.value, topic_ids: [] })
            }
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed"
          >
            <option value="">Selecione...</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
        </div>

        {form.subject_id && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Conteúdos Cobrados
            </label>
            <div className="border border-gray-200 rounded-lg p-3 max-h-48 overflow-y-auto space-y-2 bg-gray-50">
              {topics.length === 0 ? (
                <p className="text-xs text-gray-500">
                  Esta disciplina não possui conteúdos cadastrados.
                </p>
              ) : (
                topics.map((topic) => (
                  <label
                    key={topic.id}
                    className="flex items-start gap-2 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={form.topic_ids.includes(topic.id)}
                      onChange={() => toggleTopicSelection(topic.id)}
                      className="mt-1 text-indigo-600 focus:ring-indigo-500 rounded"
                    />
                    <span className="text-sm text-gray-800">{topic.name}</span>
                  </label>
                ))
              )}
            </div>
          </div>
        )}

        <Button type="submit" isLoading={saving} className="w-full mt-2">
          {saving
            ? "Salvando..."
            : editingAssessment
              ? "Salvar alterações"
              : "Criar avaliação"}
        </Button>
      </form>
    </Modal>
  );
}
