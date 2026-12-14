import { useState, type FormEvent } from "react";
import { Calendar, Clock } from "lucide-react";
import type { Subject } from "../../types/subject";
import { Button, Modal } from "../ui";

export interface ManualSessionPayload {
  subject_id: string;
  duration_minutes: number;
  session_date: string | null;
  notes: string | null;
}

interface ManualSessionModalProps {
  isOpen: boolean;
  subjects: Subject[];
  onClose: () => void;
  onSubmit: (payload: ManualSessionPayload) => Promise<void>;
}

export function ManualSessionModal({
  isOpen,
  subjects,
  onClose,
  onSubmit,
}: ManualSessionModalProps) {
  const [subjectId, setSubjectId] = useState("");
  const [minutes, setMinutes] = useState(60);
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!subjectId) {
      setError("Por favor, selecione uma disciplina.");
      return;
    }
    if (!minutes || minutes <= 0) {
      setError("A duração deve ser maior que zero minutos.");
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        subject_id: subjectId,
        duration_minutes: Number(minutes),
        session_date: date ? new Date(`${date}T12:00:00Z`).toISOString() : null,
        notes: notes || null,
      });
      onClose();
    } catch {
      setError("Erro ao registrar sessão manual.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Registrar Sessão Manual"
      icon={<Clock className="text-indigo-600" size={22} />}
    >
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Disciplina *
          </label>
          <select
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm"
          >
            <option value="">Selecione uma disciplina...</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Duração (minutos) *
          </label>
          <div className="flex gap-2 mb-2">
            {[25, 45, 60, 90].map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => setMinutes(mins)}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md border transition-all cursor-pointer ${
                  minutes === mins
                    ? "bg-indigo-50 border-indigo-500 text-indigo-700"
                    : "border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                {mins}m
              </button>
            ))}
          </div>
          <input
            type="number"
            min="1"
            max="1440"
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm"
            placeholder="Ex: 60"
          />
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 mb-1 flex items-center gap-1.5">
            <Calendar size={14} className="text-gray-400" />
            Data da Sessão
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Anotações (opcional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm resize-none"
            placeholder="Ex: Resolução de exercícios do capítulo 3..."
          />
        </div>

        <div className="flex gap-3 pt-2">
          <Button
            variant="secondary"
            onClick={onClose}
            className="flex-1"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            isLoading={saving}
            className="flex-1"
          >
            {saving ? "Salvando..." : "Salvar Sessão"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
