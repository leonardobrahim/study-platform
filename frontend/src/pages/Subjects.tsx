import { useEffect, useState } from "react";
import { BookOpen, Calendar, Plus, Sparkles } from "lucide-react";
import { authService } from "../services/authService";
import { subjectService, type SubjectPayload } from "../services/subjectService";
import { topicService } from "../services/topicService";
import type { Subject, Topic } from "../types/subject";
import { useToast } from "../hooks/useToast";
import { useSemester } from "../hooks/useSemester";
import { Button, Card, EmptyState, PageSkeleton } from "../components/ui";
import { SubjectCard } from "../components/subjects/SubjectCard";
import { SubjectFormModal } from "../components/subjects/SubjectFormModal";
import {
  TopicFormModal,
  type TopicFormValues,
} from "../components/subjects/TopicFormModal";

export function Subjects() {
  const toast = useToast();
  const {
    semesters,
    activeSemesterId,
    activeSemester,
    openManageModal,
    refreshSemesters,
  } = useSemester();
  const [seedingDemo, setSeedingDemo] = useState(false);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);

  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

  const [showTopicModal, setShowTopicModal] = useState(false);
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);
  const [topicTargetSubjectId, setTopicTargetSubjectId] = useState("");

  useEffect(() => {
    let active = true;
    async function run() {
      try {
        const subjectsData = await subjectService.getSubjects(
          activeSemesterId ?? undefined,
        );
        if (!active) return;
        setSubjects(subjectsData);
      } catch {
        if (active) {
          toast.error("Não foi possível carregar suas disciplinas.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void run();
    return () => {
      active = false;
    };
  }, [activeSemesterId, toast]);

  async function toggleSubject(subjectId: string) {
    if (expandedId === subjectId) {
      setExpandedId(null);
      return;
    }
    setExpandedId(subjectId);
    try {
      const data = await topicService.getTopics(subjectId);
      setTopics(data);
    } catch {
      toast.error("Erro ao carregar os conteúdos da disciplina.");
    }
  }

  async function toggleTopicStatus(topic: Topic) {
    const newStatus =
      topic.status === "COMPLETED" ? "NOT_STARTED" : "COMPLETED";
    setTopics((prev) =>
      prev.map((t) => (t.id === topic.id ? { ...t, status: newStatus } : t)),
    );
    try {
      await topicService.updateTopic(topic.id, { status: newStatus });
    } catch {
      toast.error("Não foi possível atualizar o status do conteúdo.");
      setTopics((prev) =>
        prev.map((t) =>
          t.id === topic.id ? { ...t, status: topic.status } : t,
        ),
      );
    }
  }

  async function handleDeleteSubject(subjectId: string) {
    if (
      !confirm(
        "Tem certeza que deseja excluir esta disciplina e todos os seus conteúdos?",
      )
    ) {
      return;
    }
    try {
      await subjectService.deleteSubject(subjectId);
      setSubjects((prev) => prev.filter((s) => s.id !== subjectId));
      if (expandedId === subjectId) {
        setExpandedId(null);
      }
      toast.success("Disciplina excluída com sucesso.");
    } catch {
      toast.error("Não foi possível excluir a disciplina.");
    }
  }

  async function handleDeleteTopic(topicId: string) {
    if (!confirm("Tem certeza que deseja excluir este conteúdo?")) return;
    try {
      await topicService.deleteTopic(topicId);
      setTopics((prev) => prev.filter((t) => t.id !== topicId));
      toast.success("Conteúdo excluído com sucesso.");
    } catch {
      toast.error("Não foi possível excluir o conteúdo.");
    }
  }

  function openCreateSubjectModal() {
    setEditingSubject(null);
    setShowSubjectModal(true);
  }

  function openEditSubjectModal(subject: Subject) {
    setEditingSubject(subject);
    setShowSubjectModal(true);
  }

  async function handleSubjectSubmit(
    payload: SubjectPayload,
    editingId: string | null,
  ) {
    if (editingId) {
      const updated = await subjectService.updateSubject(editingId, payload);
      setSubjects((prev) => {
        if (activeSemesterId && updated.semester_id !== activeSemesterId) {
          return prev.filter((s) => s.id !== editingId);
        }
        return prev.map((s) => (s.id === editingId ? updated : s));
      });
      toast.success("Disciplina atualizada com sucesso.");
    } else {
      const created = await subjectService.createSubject(payload);
      if (!activeSemesterId || created.semester_id === activeSemesterId) {
        setSubjects((prev) => [...prev, created]);
      }
      toast.success("Disciplina criada com sucesso.");
    }
  }

  function openCreateTopicModal(subjectId: string) {
    setEditingTopic(null);
    setTopicTargetSubjectId(subjectId);
    setShowTopicModal(true);
  }

  function openEditTopicModal(topic: Topic) {
    setEditingTopic(topic);
    setTopicTargetSubjectId(topic.subject_id);
    setShowTopicModal(true);
  }

  async function handleTopicSubmit(
    values: TopicFormValues,
    editingId: string | null,
  ) {
    if (editingId) {
      const updated = await topicService.updateTopic(editingId, values);
      setTopics((prev) => prev.map((t) => (t.id === editingId ? updated : t)));
      toast.success("Conteúdo atualizado com sucesso.");
    } else {
      const created = await topicService.createTopic({
        ...values,
        subject_id: topicTargetSubjectId,
      });
      if (expandedId === topicTargetSubjectId) {
        setTopics((prev) => [...prev, created]);
      }
      toast.success("Conteúdo criado com sucesso.");
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <PageSkeleton cards={3} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Disciplinas</h1>
          <p className="text-gray-500">
            {activeSemester
              ? `Matérias do semestre ${activeSemester.name}`
              : "Gerencie suas matérias e conteúdos de estudo."}
          </p>
        </div>
        <Button
          onClick={openCreateSubjectModal}
          disabled={semesters.length === 0}
          title={semesters.length === 0 ? "Crie um semestre primeiro" : ""}
        >
          <Plus size={18} />
          Nova Disciplina
        </Button>
      </Card>

      <div className="space-y-4">
        {semesters.length === 0 ? (
          <EmptyState
            icon={<Calendar size={24} />}
            title="Crie seu primeiro semestre"
            description="Antes de adicionar disciplinas, cadastre o semestre atual no seletor lateral."
            action={
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Button onClick={openManageModal}>
                  <Plus size={18} />
                  Gerenciar Semestres
                </Button>
                <Button
                  variant="secondary"
                  isLoading={seedingDemo}
                  onClick={async () => {
                    setSeedingDemo(true);
                    try {
                      const res = await authService.seedDemo();
                      await refreshSemesters();
                      const data = await subjectService.getSubjects();
                      setSubjects(data);
                      toast.success(res.message);
                    } catch {
                      toast.error("Não foi possível popular dados demo.");
                    } finally {
                      setSeedingDemo(false);
                    }
                  }}
                >
                  <Sparkles size={16} />
                  Popular dados demo
                </Button>
              </div>
            }
          />
        ) : subjects.length === 0 ? (
          <EmptyState
            icon={<BookOpen size={24} />}
            title="Nenhuma disciplina neste semestre"
            description="Adicione suas matérias para organizar conteúdos, tarefas e avaliações."
            action={
              <Button onClick={openCreateSubjectModal}>
                <Plus size={18} />
                Criar primeira disciplina
              </Button>
            }
          />
        ) : (
          subjects.map((subject) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              isExpanded={expandedId === subject.id}
              topics={expandedId === subject.id ? topics : []}
              onToggleExpand={toggleSubject}
              onEditSubject={openEditSubjectModal}
              onDeleteSubject={handleDeleteSubject}
              onCreateTopic={openCreateTopicModal}
              onEditTopic={openEditTopicModal}
              onDeleteTopic={handleDeleteTopic}
              onToggleTopicStatus={toggleTopicStatus}
            />
          ))
        )}
      </div>

      {showSubjectModal && (
        <SubjectFormModal
          key={editingSubject?.id ?? "new-subject"}
          isOpen={showSubjectModal}
          editingSubject={editingSubject}
          semesters={semesters}
          defaultSemesterId={activeSemesterId}
          onClose={() => setShowSubjectModal(false)}
          onSubmit={handleSubjectSubmit}
        />
      )}

      {showTopicModal && (
        <TopicFormModal
          key={editingTopic?.id ?? `new-topic-${topicTargetSubjectId}`}
          isOpen={showTopicModal}
          editingTopic={editingTopic}
          onClose={() => setShowTopicModal(false)}
          onSubmit={handleTopicSubmit}
        />
      )}
    </div>
  );
}
