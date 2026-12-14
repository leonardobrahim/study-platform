import { useState, type FormEvent } from "react";
import { Archive, ArchiveRestore, Calendar, Pencil, Plus } from "lucide-react";
import { semesterService } from "../../services/semesterService";
import type { Semester } from "../../types/semester";
import { useToast } from "../../hooks/useToast";
import { Badge, Button, Modal } from "../ui";

interface ManageSemestersModalProps {
  isOpen: boolean;
  semesters: Semester[];
  onClose: () => void;
  onSemestersChange: (next: Semester[]) => void;
}

interface SemesterFormState {
  name: string;
  year: number;
  period: number;
}

const emptyForm: SemesterFormState = {
  name: "",
  year: new Date().getFullYear(),
  period: 1,
};

export function ManageSemestersModal({
  isOpen,
  semesters,
  onClose,
  onSemestersChange,
}: ManageSemestersModalProps) {
  const toast = useToast();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<SemesterFormState>(emptyForm);
  const [saving, setSaving] = useState(false);

  function startCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function startEdit(semester: Semester) {
    setEditingId(semester.id);
    setForm({
      name: semester.name,
      year: semester.year,
      period: semester.period,
    });
    setShowForm(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        const updated = await semesterService.updateSemester(editingId, form);
        onSemestersChange(
          semesters.map((s) => (s.id === editingId ? updated : s)),
        );
        toast.success("Semestre atualizado com sucesso.");
      } else {
        const created = await semesterService.createSemester(form);
        onSemestersChange([...semesters, created]);
        toast.success("Semestre criado com sucesso.");
      }
      setShowForm(false);
    } catch {
      toast.error("Não foi possível salvar o semestre.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleArchive(semester: Semester) {
    const newStatus = semester.status === "ACTIVE" ? "ARCHIVED" : "ACTIVE";
    try {
      const updated = await semesterService.updateSemester(semester.id, {
        status: newStatus,
      });
      onSemestersChange(
        semesters.map((s) => (s.id === semester.id ? updated : s)),
      );
      toast.success(
        newStatus === "ARCHIVED"
          ? "Semestre arquivado."
          : "Semestre reativado.",
      );
    } catch {
      toast.error("Não foi possível atualizar o status do semestre.");
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Gerenciar Semestres"
      subtitle="Organize seus períodos letivos e alterne o semestre ativo."
      icon={<Calendar className="text-indigo-600" size={20} />}
      maxWidth="lg"
    >
      <div className="space-y-5">
        {!showForm ? (
          <div className="flex justify-end">
            <Button size="sm" onClick={startCreate}>
              <Plus size={16} />
              Novo Semestre
            </Button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-800">
                {editingId ? "Editar Semestre" : "Novo Semestre"}
              </h3>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-xs text-gray-500 hover:text-gray-700 cursor-pointer"
              >
                Cancelar
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Nome do semestre
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ex: 2026.2"
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Ano
                </label>
                <input
                  type="number"
                  required
                  value={form.year}
                  onChange={(e) =>
                    setForm({ ...form, year: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Período
                </label>
                <select
                  value={form.period}
                  onChange={(e) =>
                    setForm({ ...form, period: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value={1}>1º Semestre</option>
                  <option value={2}>2º Semestre</option>
                </select>
              </div>
            </div>
            <Button type="submit" size="sm" isLoading={saving} className="w-full">
              {saving
                ? "Salvando..."
                : editingId
                  ? "Salvar alterações"
                  : "Criar semestre"}
            </Button>
          </form>
        )}

        {semesters.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-6">
            Nenhum semestre cadastrado ainda.
          </p>
        ) : (
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {semesters.map((semester) => (
              <div
                key={semester.id}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-gray-200 bg-white"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-gray-900 truncate">
                      {semester.name}
                    </p>
                    <Badge
                      variant={
                        semester.status === "ACTIVE" ? "success" : "neutral"
                      }
                    >
                      {semester.status === "ACTIVE" ? "Ativo" : "Arquivado"}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {semester.year}.{semester.period}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEdit(semester)}
                    className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                    title="Editar semestre"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => void toggleArchive(semester)}
                    className="p-2 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
                    title={
                      semester.status === "ACTIVE" ? "Arquivar" : "Reativar"
                    }
                  >
                    {semester.status === "ACTIVE" ? (
                      <Archive size={16} />
                    ) : (
                      <ArchiveRestore size={16} />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
