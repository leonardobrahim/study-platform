import { useEffect, useState, type FormEvent } from "react";
import { Award, CheckSquare, Zap } from "lucide-react";
import { subjectService } from "../services/subjectService";
import { taskService } from "../services/taskService";
import { assessmentService } from "../services/assessmentService";
import type { Subject } from "../types/subject";
import { useSemester } from "../hooks/useSemester";
import { useToast } from "../hooks/useToast";
import { dateAndTimeToIso } from "../utils/date";
import { Button, Modal } from "./ui";

interface QuickCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type CaptureKind = "TASK" | "ASSESSMENT";

export function QuickCaptureModal({ isOpen, onClose }: QuickCaptureModalProps) {
  const toast = useToast();
  const { activeSemesterId } = useSemester();

  const [kind, setKind] = useState<CaptureKind>("TASK");
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [title, setTitle] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [priority, setPriority] = useState<"LOW" | "MEDIUM" | "HIGH">("MEDIUM");
  const [assessmentType, setAssessmentType] = useState<"PROVA" | "TRABALHO">(
    "PROVA",
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    async function loadSubjects() {
      try {
        const data = await subjectService.getSubjects(
          activeSemesterId ?? undefined,
        );
        if (active) setSubjects(data);
      } catch {
        if (active) setSubjects([]);
      }
    }
    void loadSubjects();
    return () => {
      active = false;
    };
  }, [isOpen, activeSemesterId]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    if (kind === "ASSESSMENT" && !subjectId) {
      toast.warning("Selecione uma disciplina para a avaliação.");
      return;
    }

    setSaving(true);
    try {
      const isoDate = dateAndTimeToIso(date, time);
      if (kind === "TASK") {
        await taskService.createTask({
          title: title.trim(),
          description: null,
          due_date: isoDate,
          estimated_duration: null,
          priority,
          status: "PENDING",
          subject_id: subjectId || null,
          topic_id: null,
        });
        toast.success("Tarefa criada com sucesso!");
      } else {
        await assessmentService.createAssessment({
          title: title.trim(),
          type: assessmentType,
          date: isoDate,
          subject_id: subjectId,
          topic_ids: [],
        });
        toast.success("Avaliação criada com sucesso!");
      }

      window.dispatchEvent(new CustomEvent("studyapp:data-updated"));
      setTitle("");
      setDate("");
      setTime("");
      onClose();
    } catch {
      toast.error("Não foi possível salvar. Verifique os campos.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Nova Atividade"
      subtitle="Atalho global (Ctrl + K) para criar uma tarefa ou avaliação de qualquer tela."
      icon={<Zap className="text-indigo-600" size={20} />}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2 bg-gray-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setKind("TASK")}
            className={`flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              kind === "TASK"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <CheckSquare size={16} />
            Nova Tarefa
          </button>
          <button
            type="button"
            onClick={() => setKind("ASSESSMENT")}
            className={`flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              kind === "ASSESSMENT"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <Award size={16} />
            Nova Avaliação
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Título *
            </label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                kind === "TASK"
                  ? "Ex: Resolver lista 4 de Cálculo"
                  : "Ex: Prova P2"
              }
              className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Disciplina {kind === "ASSESSMENT" ? "*" : "(opcional)"}
            </label>
            <select
              required={kind === "ASSESSMENT"}
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="">
                {kind === "TASK" ? "Nenhuma" : "Selecione uma disciplina..."}
              </option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {kind === "TASK" ? "Prazo" : "Data"}
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Horário (opcional)
              </label>
              <input
                type="time"
                value={time}
                disabled={!date}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>

            {kind === "TASK" ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Prioridade
                </label>
                <select
                  value={priority}
                  onChange={(e) =>
                    setPriority(
                      e.target.value as "LOW" | "MEDIUM" | "HIGH",
                    )
                  }
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="LOW">Baixa</option>
                  <option value="MEDIUM">Média</option>
                  <option value="HIGH">Alta</option>
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tipo
                </label>
                <select
                  value={assessmentType}
                  onChange={(e) =>
                    setAssessmentType(e.target.value as "PROVA" | "TRABALHO")
                  }
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="PROVA">Prova</option>
                  <option value="TRABALHO">Trabalho</option>
                </select>
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-1">
            <Button variant="secondary" onClick={onClose} className="flex-1">
              Cancelar
            </Button>
            <Button type="submit" isLoading={saving} className="flex-1">
              {saving ? "Salvando..." : "Salvar"}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
