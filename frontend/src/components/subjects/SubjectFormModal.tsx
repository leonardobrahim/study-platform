import { useState, type FormEvent } from "react";
import type { Semester } from "../../types/semester";
import type { Subject } from "../../types/subject";
import type { SubjectPayload } from "../../services/subjectService";
import {
  DEFAULT_SUBJECT_COLOR,
  SUBJECT_COLOR_PALETTE,
  getSubjectColor,
} from "../../utils/subjectColors";
import { Button, Modal } from "../ui";

interface SubjectFormModalProps {
  isOpen: boolean;
  editingSubject: Subject | null;
  semesters: Semester[];
  defaultSemesterId?: string | null;
  onClose: () => void;
  onSubmit: (payload: SubjectPayload, editingId: string | null) => Promise<void>;
}

interface SubjectFormState {
  name: string;
  semester_id: string;
  code: string;
  professor: string;
  description: string;
  color: string;
  passing_grade: string;
}

function getInitialForm(
  editingSubject: Subject | null,
  semesters: Semester[],
  defaultSemesterId?: string | null,
): SubjectFormState {
  if (editingSubject) {
    return {
      name: editingSubject.name,
      semester_id: editingSubject.semester_id,
      code: editingSubject.code ?? "",
      professor: editingSubject.professor ?? "",
      description: editingSubject.description ?? "",
      color: getSubjectColor(editingSubject.color),
      passing_grade: String(editingSubject.passing_grade ?? 6),
    };
  }

  return {
    name: "",
    semester_id: defaultSemesterId || semesters[0]?.id || "",
    code: "",
    professor: "",
    description: "",
    color: DEFAULT_SUBJECT_COLOR,
    passing_grade: "6",
  };
}

export function SubjectFormModal({
  isOpen,
  editingSubject,
  semesters,
  defaultSemesterId,
  onClose,
  onSubmit,
}: SubjectFormModalProps) {
  const [form, setForm] = useState<SubjectFormState>(() =>
    getInitialForm(editingSubject, semesters, defaultSemesterId),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!form.semester_id) {
      setError("Selecione um semestre.");
      return;
    }

    setSaving(true);
    try {
      await onSubmit(
        {
          name: form.name,
          semester_id: form.semester_id,
          code: form.code || null,
          professor: form.professor || null,
          description: form.description || null,
          color: form.color || DEFAULT_SUBJECT_COLOR,
          passing_grade: form.passing_grade ? Number(form.passing_grade) : 6.0,
        },
        editingSubject?.id ?? null,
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
      title={editingSubject ? "Editar Disciplina" : "Nova Disciplina"}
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
            placeholder="Ex: Banco de Dados"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Semestre
            </label>
            <select
              required
              value={form.semester_id}
              onChange={(e) =>
                setForm({ ...form, semester_id: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
            >
              <option value="">Selecione...</option>
              {semesters.map((sem) => (
                <option key={sem.id} value={sem.id}>
                  {sem.name} ({sem.year}.{sem.period}
                  {sem.status === "ARCHIVED" ? " • arquivado" : ""})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Código
            </label>
            <input
              type="text"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
              placeholder="Ex: BD101"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Cor da disciplina
          </label>
          <div className="flex flex-wrap items-center gap-2">
            {SUBJECT_COLOR_PALETTE.map((option) => {
              const isSelected =
                form.color.toLowerCase() === option.hex.toLowerCase();
              return (
                <button
                  key={option.hex}
                  type="button"
                  onClick={() => setForm({ ...form, color: option.hex })}
                  title={option.label}
                  aria-label={`Cor ${option.label}`}
                  className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                    isSelected
                      ? "border-gray-900 scale-110 ring-2 ring-offset-1 ring-gray-300"
                      : "border-transparent hover:scale-105"
                  }`}
                  style={{ backgroundColor: option.hex }}
                />
              );
            })}
            <label
              className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600 ml-1 cursor-pointer"
              title="Escolher cor personalizada"
            >
              <input
                type="color"
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                className="w-7 h-7 rounded border border-gray-300 cursor-pointer p-0"
              />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Professor
            </label>
            <input
              type="text"
              value={form.professor}
              onChange={(e) => setForm({ ...form, professor: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nota mínima para aprovação
            </label>
            <input
              type="number"
              step="0.1"
              min={0}
              max={100}
              required
              value={form.passing_grade}
              onChange={(e) =>
                setForm({ ...form, passing_grade: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
            />
          </div>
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

        <Button type="submit" isLoading={saving} className="w-full">
          {saving
            ? "Salvando..."
            : editingSubject
              ? "Salvar alterações"
              : "Criar disciplina"}
        </Button>
      </form>
    </Modal>
  );
}
