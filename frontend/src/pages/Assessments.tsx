import { useEffect, useState } from "react";
import { Award, Plus } from "lucide-react";
import { assessmentService } from "../services/assessmentService";
import { subjectService } from "../services/subjectService";
import type { Assessment } from "../types/assessment";
import type { Subject } from "../types/subject";
import { useToast } from "../hooks/useToast";
import { Button, Card, EmptyState, PageSkeleton } from "../components/ui";
import { ActivityTabs } from "../components/ui/ActivityTabs";
import { AssessmentCard } from "../components/assessments/AssessmentCard";
import { GradeCalculatorCard } from "../components/assessments/GradeCalculatorCard";
import {
  AssessmentFormModal,
  type AssessmentFormPayload,
} from "../components/assessments/AssessmentFormModal";

export function Assessments() {
  const toast = useToast();
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingAssessment, setEditingAssessment] =
    useState<Assessment | null>(null);

  useEffect(() => {
    let active = true;
    async function run() {
      try {
        const [assessmentsData, subjectsData] = await Promise.all([
          assessmentService.getAssessments(),
          subjectService.getSubjects(),
        ]);
        if (!active) return;
        setAssessments(assessmentsData);
        setSubjects(subjectsData);
      } catch {
        if (active) {
          toast.error("Não foi possível carregar suas avaliações.");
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

  async function handleDeleteAssessment(id: string) {
    if (!confirm("Tem certeza que deseja excluir esta avaliação?")) return;
    try {
      await assessmentService.deleteAssessment(id);
      setAssessments((prev) => prev.filter((a) => a.id !== id));
      toast.success("Avaliação excluída com sucesso.");
    } catch {
      toast.error("Não foi possível excluir a avaliação.");
    }
  }

  function openCreateModal() {
    setEditingAssessment(null);
    setShowModal(true);
  }

  function openEditModal(assessment: Assessment) {
    setEditingAssessment(assessment);
    setShowModal(true);
  }

  async function handleSubmit(
    payload: AssessmentFormPayload,
    editingId: string | null,
  ) {
    if (editingId) {
      const updated = await assessmentService.updateAssessment(editingId, {
        title: payload.title,
        type: payload.type,
        date: payload.date,
        weight: payload.weight,
        grade: payload.grade,
        topic_ids: payload.topic_ids,
      });
      setAssessments((prev) =>
        prev.map((a) => (a.id === editingId ? updated : a)),
      );
      toast.success("Avaliação atualizada com sucesso.");
    } else {
      const created = await assessmentService.createAssessment(payload);
      setAssessments((prev) => [...prev, created]);
      toast.success("Avaliação criada com sucesso.");
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <PageSkeleton cards={3} />
      </div>
    );
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcoming = assessments
    .filter((a) => {
      if (!a.date) return true;
      const d = new Date(a.date);
      d.setHours(0, 0, 0, 0);
      return d >= today;
    })
    .sort((a, b) => {
      if (!a.date) return 1;
      if (!b.date) return -1;
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    });

  const past = assessments
    .filter((a) => {
      if (!a.date) return false;
      const d = new Date(a.date);
      d.setHours(0, 0, 0, 0);
      return d < today;
    })
    .sort((a, b) => new Date(b.date!).getTime() - new Date(a.date!).getTime());

  const getSubject = (subjectId: string) =>
    subjects.find((s) => s.id === subjectId);

  const renderSection = (
    title: string,
    list: Assessment[],
    colorClass: string,
  ) => {
    if (list.length === 0) return null;
    return (
      <div className="mb-8 last:mb-0">
        <h2 className={`text-lg font-bold mb-4 ${colorClass}`}>
          {title} ({list.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {list.map((assessment) => {
            const subject = getSubject(assessment.subject_id);
            return (
              <AssessmentCard
                key={assessment.id}
                assessment={assessment}
                subjectName={subject?.name || "Desconhecida"}
                subjectColor={subject?.color}
                passingGrade={subject?.passing_grade}
                onEdit={openEditModal}
                onDelete={handleDeleteAssessment}
              />
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Avaliações</h1>
          <p className="text-gray-500">Gerencie suas provas e trabalhos.</p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus size={18} />
          Nova Avaliação
        </Button>
      </Card>

      <ActivityTabs />

      <div>
        {assessments.length === 0 ? (
          <EmptyState
            icon={<Award size={24} />}
            title="Nenhuma avaliação cadastrada"
            description="Cadastre suas provas e trabalhos para acompanhar datas e preparação."
            action={
              <Button onClick={openCreateModal}>
                <Plus size={18} />
                Nova Avaliação
              </Button>
            }
          />
        ) : (
          <>
            <GradeCalculatorCard assessments={assessments} subjects={subjects} />
            {renderSection("Próximas Avaliações", upcoming, "text-indigo-600")}
            {renderSection("Avaliações Passadas", past, "text-gray-500")}
          </>
        )}
      </div>

      {showModal && (
        <AssessmentFormModal
          key={editingAssessment?.id ?? "new-assessment"}
          isOpen={showModal}
          editingAssessment={editingAssessment}
          subjects={subjects}
          onClose={() => setShowModal(false)}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}
