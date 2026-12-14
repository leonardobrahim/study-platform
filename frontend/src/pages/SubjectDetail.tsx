import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  CheckCircle,
  CheckSquare,
  Circle,
  Clock,
  ListPlus,
  Pencil,
  Play,
  Plus,
  Trash2,
} from "lucide-react";
import { subjectService } from "../services/subjectService";
import { topicService } from "../services/topicService";
import { taskService, type TaskPayload } from "../services/taskService";
import { assessmentService } from "../services/assessmentService";
import type { SubjectOverview, Topic } from "../types/subject";
import type { Task } from "../types/task";
import { formatTimeShort } from "../utils/date";
import { getSubjectColor } from "../utils/subjectColors";
import { useToast } from "../hooks/useToast";
import { Badge, Button, Card, EmptyState, PageSkeleton } from "../components/ui";
import {
  TopicFormModal,
  type TopicFormValues,
} from "../components/subjects/TopicFormModal";
import { BulkTopicsModal } from "../components/subjects/BulkTopicsModal";
import { TaskFormModal } from "../components/tasks/TaskFormModal";
import {
  AssessmentFormModal,
  type AssessmentFormPayload,
} from "../components/assessments/AssessmentFormModal";

type DetailTab = "topics" | "tasks" | "assessments" | "sessions";

export function SubjectDetail() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const [overview, setOverview] = useState<SubjectOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<DetailTab>("topics");

  const [showTopicModal, setShowTopicModal] = useState(false);
  const [showBulkTopicsModal, setShowBulkTopicsModal] = useState(false);
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showAssessmentModal, setShowAssessmentModal] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    async function loadOverview() {
      try {
        const data = await subjectService.getSubjectOverview(id!);
        if (active) setOverview(data);
      } catch {
        if (active) toast.error("Não foi possível carregar os detalhes da matéria.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadOverview();
    return () => {
      active = false;
    };
  }, [id, toast]);

  async function refreshOverview() {
    if (!id) return;
    const data = await subjectService.getSubjectOverview(id);
    setOverview(data);
  }

  async function handleToggleTopic(topic: Topic) {
    if (!overview) return;
    const newStatus =
      topic.status === "COMPLETED" ? "NOT_STARTED" : "COMPLETED";
    setOverview({
      ...overview,
      topics: overview.topics.map((t) =>
        t.id === topic.id ? { ...t, status: newStatus } : t,
      ),
    });
    try {
      await topicService.updateTopic(topic.id, { status: newStatus });
    } catch {
      toast.error("Não foi possível atualizar o conteúdo.");
      await refreshOverview();
    }
  }

  async function handleTopicSubmit(
    values: TopicFormValues,
    editingId: string | null,
  ) {
    if (!overview) return;
    if (editingId) {
      await topicService.updateTopic(editingId, values);
      toast.success("Conteúdo atualizado com sucesso.");
    } else {
      await topicService.createTopic({
        ...values,
        subject_id: overview.subject.id,
      });
      toast.success("Conteúdo criado com sucesso.");
    }
    await refreshOverview();
  }

  async function handleDeleteTopic(topicId: string) {
    if (!confirm("Excluir este conteúdo?")) return;
    try {
      await topicService.deleteTopic(topicId);
      toast.success("Conteúdo excluído.");
      await refreshOverview();
    } catch {
      toast.error("Não foi possível excluir o conteúdo.");
    }
  }

  async function handleToggleTask(task: Task) {
    if (!overview) return;
    const newStatus = task.status === "COMPLETED" ? "PENDING" : "COMPLETED";
    setOverview({
      ...overview,
      tasks: overview.tasks.map((t) =>
        t.id === task.id ? { ...t, status: newStatus } : t,
      ),
    });
    try {
      await taskService.updateTask(task.id, { status: newStatus });
    } catch {
      toast.error("Não foi possível atualizar a tarefa.");
      await refreshOverview();
    }
  }

  async function handleTaskSubmit(payload: TaskPayload) {
    if (!overview) return;
    await taskService.createTask({
      ...payload,
      subject_id: overview.subject.id,
    });
    toast.success("Tarefa criada com sucesso.");
    await refreshOverview();
  }

  async function handleAssessmentSubmit(payload: AssessmentFormPayload) {
    if (!overview) return;
    await assessmentService.createAssessment({
      ...payload,
      subject_id: overview.subject.id,
    });
    toast.success("Avaliação criada com sucesso.");
    await refreshOverview();
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto">
        <PageSkeleton cards={3} />
      </div>
    );
  }

  if (!overview) {
    return (
      <div className="max-w-3xl mx-auto">
        <EmptyState
          icon={<BookOpen size={24} />}
          title="Disciplina não encontrada"
          description="Verifique se ela ainda existe ou volte para a lista de disciplinas."
          action={
            <Link to="/subjects">
              <Button>Voltar para Disciplinas</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const { subject, topics, tasks, assessments, total_studied_seconds, recent_sessions } =
    overview;
  const color = getSubjectColor(subject.color);
  const completedTopics = topics.filter((t) => t.status === "COMPLETED").length;
  const progress =
    topics.length > 0 ? Math.round((completedTopics / topics.length) * 100) : 0;
  const pendingTasks = tasks.filter((t) => t.status === "PENDING").length;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/subjects"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-indigo-600 transition-colors"
        >
          <ArrowLeft size={16} />
          Voltar para Disciplinas
        </Link>
        <Link to="/focus">
          <Button size="sm">
            <Play size={15} />
            Estudar agora
          </Button>
        </Link>
      </div>

      <Card className="overflow-hidden relative">
        <div
          className="h-2 w-full absolute top-0 left-0"
          style={{ backgroundColor: color }}
        />
        <div className="pt-2 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className="p-3.5 rounded-xl text-white shrink-0"
              style={{ backgroundColor: color }}
            >
              <BookOpen size={26} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-gray-900">
                  {subject.name}
                </h1>
                {subject.code && <Badge variant="neutral">{subject.code}</Badge>}
              </div>
              {subject.professor && (
                <p className="text-sm text-gray-500 mt-0.5">
                  Prof: {subject.professor}
                </p>
              )}
              {subject.description && (
                <p className="text-sm text-gray-600 mt-2 max-w-2xl">
                  {subject.description}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="bg-gray-50 rounded-xl p-3 text-center border border-gray-100">
              <p className="text-xs text-gray-500">Progresso</p>
              <p className="text-lg font-bold text-gray-900">{progress}%</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 text-center border border-gray-100">
              <p className="text-xs text-gray-500">Estudado</p>
              <p className="text-lg font-bold text-indigo-600">
                {formatTimeShort(total_studied_seconds)}
              </p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 text-center border border-gray-100">
              <p className="text-xs text-gray-500">Pendentes</p>
              <p className="text-lg font-bold text-gray-900">{pendingTasks}</p>
            </div>
          </div>
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex bg-white p-1 rounded-xl border border-gray-200 shadow-sm overflow-x-auto">
          {(
            [
              { id: "topics", label: `Conteúdos (${topics.length})` },
              { id: "tasks", label: `Tarefas (${tasks.length})` },
              { id: "assessments", label: `Avaliações (${assessments.length})` },
              { id: "sessions", label: `Sessões (${recent_sessions.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === tab.id
                  ? "bg-indigo-600 text-white"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {activeTab === "topics" && (
            <>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setShowBulkTopicsModal(true)}
              >
                <ListPlus size={16} />
                Importar tópicos em lote
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setEditingTopic(null);
                  setShowTopicModal(true);
                }}
              >
                <Plus size={16} />
                Novo Conteúdo
              </Button>
            </>
          )}
          {activeTab === "tasks" && (
            <Button size="sm" onClick={() => setShowTaskModal(true)}>
              <Plus size={16} />
              Nova Tarefa
            </Button>
          )}
          {activeTab === "assessments" && (
            <Button size="sm" onClick={() => setShowAssessmentModal(true)}>
              <Plus size={16} />
              Nova Avaliação
            </Button>
          )}
        </div>
      </div>

      {activeTab === "topics" && (
        <div className="space-y-3">
          {topics.length === 0 ? (
            <EmptyState
              icon={<BookOpen size={22} />}
              title="Nenhum conteúdo cadastrado"
              description="Adicione os tópicos da ementa para acompanhar seu domínio na matéria."
              action={
                <Button
                  size="sm"
                  onClick={() => {
                    setEditingTopic(null);
                    setShowTopicModal(true);
                  }}
                >
                  <Plus size={16} />
                  Adicionar Conteúdo
                </Button>
              }
            />
          ) : (
            topics.map((topic) => {
              const done = topic.status === "COMPLETED";
              return (
                <Card
                  key={topic.id}
                  padding="sm"
                  className="flex items-center gap-3 hover:border-indigo-200 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => void handleToggleTopic(topic)}
                    className="cursor-pointer text-gray-400"
                  >
                    {done ? (
                      <CheckCircle className="text-green-500" size={22} />
                    ) : (
                      <Circle className="hover:text-indigo-500" size={22} />
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`font-semibold ${done ? "text-gray-400 line-through" : "text-gray-900"}`}
                    >
                      {topic.name}
                    </p>
                    {topic.description && (
                      <p className="text-xs text-gray-500 truncate">
                        {topic.description}
                      </p>
                    )}
                  </div>
                  <Badge
                    variant={
                      topic.difficulty === "HARD"
                        ? "danger"
                        : topic.difficulty === "MEDIUM"
                          ? "warning"
                          : "success"
                    }
                  >
                    {topic.difficulty === "HARD"
                      ? "Difícil"
                      : topic.difficulty === "MEDIUM"
                        ? "Médio"
                        : "Fácil"}
                  </Badge>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTopic(topic);
                      setShowTopicModal(true);
                    }}
                    className="p-2 text-gray-400 hover:text-indigo-600 rounded-lg cursor-pointer"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteTopic(topic.id)}
                    className="p-2 text-gray-400 hover:text-red-600 rounded-lg cursor-pointer"
                  >
                    <Trash2 size={16} />
                  </button>
                </Card>
              );
            })
          )}
        </div>
      )}

      {activeTab === "tasks" && (
        <div className="space-y-3">
          {tasks.length === 0 ? (
            <EmptyState
              icon={<CheckSquare size={22} />}
              title="Nenhuma tarefa nesta matéria"
              description="Crie listas de exercícios ou entregas vinculadas a esta disciplina."
              action={
                <Button size="sm" onClick={() => setShowTaskModal(true)}>
                  <Plus size={16} />
                  Nova Tarefa
                </Button>
              }
            />
          ) : (
            tasks.map((task) => {
              const done = task.status === "COMPLETED";
              return (
                <Card
                  key={task.id}
                  padding="sm"
                  className="flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => void handleToggleTask(task)}
                    className="flex items-center gap-3 text-left flex-1 cursor-pointer min-w-0"
                  >
                    {done ? (
                      <CheckCircle className="text-green-500 shrink-0" size={20} />
                    ) : (
                      <Circle className="text-gray-400 shrink-0" size={20} />
                    )}
                    <div className="min-w-0">
                      <p
                        className={`font-semibold truncate ${done ? "text-gray-400 line-through" : "text-gray-900"}`}
                      >
                        {task.title}
                      </p>
                      {task.due_date && (
                        <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                          <Calendar size={12} />
                          {new Date(task.due_date).toLocaleDateString("pt-BR")}
                        </p>
                      )}
                    </div>
                  </button>
                  <Badge
                    variant={
                      task.priority === "HIGH"
                        ? "danger"
                        : task.priority === "MEDIUM"
                          ? "warning"
                          : "info"
                    }
                  >
                    {task.priority === "HIGH"
                      ? "Alta"
                      : task.priority === "MEDIUM"
                        ? "Média"
                        : "Baixa"}
                  </Badge>
                </Card>
              );
            })
          )}
        </div>
      )}

      {activeTab === "assessments" && (
        <div className="space-y-3">
          {assessments.length === 0 ? (
            <EmptyState
              icon={<Award size={22} />}
              title="Nenhuma avaliação cadastrada"
              description="Registre provas e trabalhos desta disciplina para acompanhar sua preparação."
              action={
                <Button size="sm" onClick={() => setShowAssessmentModal(true)}>
                  <Plus size={16} />
                  Nova Avaliação
                </Button>
              }
            />
          ) : (
            assessments.map((assessment) => (
              <Card
                key={assessment.id}
                padding="sm"
                className="flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        assessment.type === "PROVA" ? "danger" : "info"
                      }
                    >
                      {assessment.type === "PROVA" ? "Prova" : "Trabalho"}
                    </Badge>
                    <p className="font-bold text-gray-900">
                      {assessment.title}
                    </p>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {assessment.topics.length} conteúdo(s) vinculados
                  </p>
                </div>
                {assessment.date && (
                  <span className="text-xs font-medium text-gray-500 flex items-center gap-1">
                    <Calendar size={14} />
                    {new Date(assessment.date).toLocaleDateString("pt-BR")} às{" "}
                    {new Date(assessment.date).toLocaleTimeString("pt-BR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                )}
              </Card>
            ))
          )}
        </div>
      )}

      {activeTab === "sessions" && (
        <div className="space-y-3">
          {recent_sessions.length === 0 ? (
            <EmptyState
              icon={<Clock size={22} />}
              title="Nenhuma sessão registrada"
              description="Inicie o cronômetro na aba Foco para registrar seu tempo nesta disciplina."
              action={
                <Link to="/focus">
                  <Button size="sm">
                    <Play size={16} />
                    Ir para Foco
                  </Button>
                </Link>
              }
            />
          ) : (
            recent_sessions.map((session) => (
              <Card
                key={session.id}
                padding="sm"
                className="flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    {new Date(session.start_time).toLocaleDateString("pt-BR")}
                  </p>
                  {session.notes && (
                    <p className="text-xs text-gray-500 italic">
                      "{session.notes}"
                    </p>
                  )}
                </div>
                <span className="font-bold text-indigo-600 text-sm">
                  {formatTimeShort(session.duration ?? 0)}
                </span>
              </Card>
            ))
          )}
        </div>
      )}

      {showTopicModal && (
        <TopicFormModal
          key={editingTopic?.id ?? "subject-detail-new-topic"}
          isOpen={showTopicModal}
          editingTopic={editingTopic}
          onClose={() => setShowTopicModal(false)}
          onSubmit={handleTopicSubmit}
        />
      )}

      {showBulkTopicsModal && (
        <BulkTopicsModal
          isOpen={showBulkTopicsModal}
          subjectId={subject.id}
          onClose={() => setShowBulkTopicsModal(false)}
          onImported={refreshOverview}
        />
      )}

      {showTaskModal && (
        <TaskFormModal
          key="subject-detail-new-task"
          isOpen={showTaskModal}
          editingTask={null}
          subjects={[subject]}
          defaultSubjectId={subject.id}
          onClose={() => setShowTaskModal(false)}
          onSubmit={handleTaskSubmit}
        />
      )}

      {showAssessmentModal && (
        <AssessmentFormModal
          key="subject-detail-new-assessment"
          isOpen={showAssessmentModal}
          editingAssessment={null}
          subjects={[subject]}
          defaultSubjectId={subject.id}
          onClose={() => setShowAssessmentModal(false)}
          onSubmit={handleAssessmentSubmit}
        />
      )}
    </div>
  );
}
