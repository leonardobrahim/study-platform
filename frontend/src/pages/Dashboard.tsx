import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Flame, Play, RefreshCw, Sparkles } from "lucide-react";
import { dashboardService } from "../services/dashboardService";
import { authService } from "../services/authService";
import type { DashboardData } from "../types/dashboard";
import { useAuth } from "../hooks/useAuth";
import { useSemester } from "../hooks/useSemester";
import { useToast } from "../hooks/useToast";
import { computeStudyStreak, formatLongDate, getGreeting } from "../utils/greeting";
import { Button, Card, EmptyState, PageSkeleton } from "../components/ui";
import { DashboardKpiCards } from "../components/dashboard/DashboardKpiCards";
import { StudyQueueCard } from "../components/dashboard/StudyQueueCard";
import { StudyHeatmapCard } from "../components/dashboard/StudyHeatmapCard";
import { StudyCharts } from "../components/dashboard/StudyCharts";
import { DashboardLists } from "../components/dashboard/DashboardLists";
import { SubjectProgressList } from "../components/dashboard/SubjectProgressList";

export function Dashboard() {
  const toast = useToast();
  const { user } = useAuth();
  const { refreshSemesters } = useSemester();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [seedingDemo, setSeedingDemo] = useState(false);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const summary = await dashboardService.getSummary();
      setData(summary);
    } catch {
      setError("Não foi possível carregar os dados da sua trilha agora.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function run() {
      try {
        const summary = await dashboardService.getSummary();
        if (active) setData(summary);
      } catch {
        if (active) {
          setError("Não foi possível carregar os dados da sua trilha agora.");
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
  }, []);

  async function handleSeedDemo() {
    setSeedingDemo(true);
    try {
      const result = await authService.seedDemo();
      await refreshSemesters();
      await fetchDashboard();
      toast.success(result.message);
    } catch {
      toast.error("Não foi possível popular os dados de demonstração.");
    } finally {
      setSeedingDemo(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto pb-12">
        <PageSkeleton cards={4} />
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card className="max-w-md mx-auto mt-16 text-center space-y-4">
        <p className="text-gray-700 font-medium">
          {error || "Nenhum dado encontrado."}
        </p>
        <Button onClick={() => void fetchDashboard()}>
          <RefreshCw size={16} />
          Tentar novamente
        </Button>
      </Card>
    );
  }

  const isEmptyWorkspace =
    data.subjects_progress.length === 0 &&
    data.total_time_studied_seconds === 0 &&
    data.pending_tasks_count === 0 &&
    data.recent_sessions.length === 0;

  const firstName = user?.name?.trim().split(/\s+/)[0] ?? "";
  const streak = computeStudyStreak(data.study_heatmap ?? []);
  const queueSize = data.study_queue?.length ?? 0;

  const headline = isEmptyWorkspace
    ? "Vamos montar a sua trilha."
    : queueSize > 0
      ? `Você tem ${queueSize} ${queueSize === 1 ? "item" : "itens"} na fila de estudo.`
      : "Tudo em dia por aqui. Que tal adiantar uma revisão?";

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      <Card className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-10 -top-16 w-64 h-64 rounded-full bg-accent-100/60 blur-2xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
              Seu plano de hoje · {formatLongDate()}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-1">
              {getGreeting()}
              {firstName ? `, ${firstName}` : ""}!
            </h1>
            <p className="text-gray-500 mt-1">{headline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {streak > 0 && (
              <span
                className="inline-flex items-center gap-1.5 bg-accent-100 text-accent-700 font-bold text-sm px-3.5 py-2 rounded-full"
                title="Dias seguidos com pelo menos uma sessão de estudo"
              >
                <Flame size={16} />
                {streak} {streak === 1 ? "dia" : "dias"} seguidos
              </span>
            )}
            <Link
              to="/focus"
              className="inline-flex items-center gap-2 bg-brand-600 text-white font-semibold px-5 py-2.5 rounded-xl shadow-sm hover:bg-brand-700 active:scale-[0.98] transition-all"
            >
              <Play size={18} />
              Iniciar foco
            </Link>
          </div>
        </div>
      </Card>

      {isEmptyWorkspace ? (
        <EmptyState
          icon={<Sparkles size={26} />}
          title="Bem-vindo à UniTrilha!"
          description="Você ainda não tem disciplinas ou sessões registradas. Comece criando seu semestre e suas matérias, ou carregue dados de demonstração para explorar a sua trilha."
          action={
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link to="/subjects">
                <Button>Criar primeira disciplina</Button>
              </Link>
              <Button
                variant="secondary"
                isLoading={seedingDemo}
                onClick={() => void handleSeedDemo()}
              >
                <Sparkles size={16} />
                {seedingDemo ? "Populando..." : "Popular dados de demonstração"}
              </Button>
            </div>
          }
        />
      ) : (
        <>
          <DashboardKpiCards data={data} />

          <StudyQueueCard items={data.study_queue ?? []} />

          <StudyHeatmapCard days={data.study_heatmap ?? []} />

          <StudyCharts
            studyTimeBySubject={data.study_time_by_subject}
            studyTimeLast7Days={data.study_time_last_7_days}
          />

          <DashboardLists
            nextTasks={data.next_tasks}
            recentSessions={data.recent_sessions}
          />

          <SubjectProgressList subjectsProgress={data.subjects_progress} />
        </>
      )}
    </div>
  );
}
