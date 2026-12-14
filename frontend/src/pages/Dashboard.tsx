import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Play, RefreshCw, Sparkles } from "lucide-react";
import { dashboardService } from "../services/dashboardService";
import { authService } from "../services/authService";
import type { DashboardData } from "../types/dashboard";
import { useSemester } from "../hooks/useSemester";
import { useToast } from "../hooks/useToast";
import { Button, Card, EmptyState, PageSkeleton } from "../components/ui";
import { DashboardKpiCards } from "../components/dashboard/DashboardKpiCards";
import { StudyQueueCard } from "../components/dashboard/StudyQueueCard";
import { StudyHeatmapCard } from "../components/dashboard/StudyHeatmapCard";
import { StudyCharts } from "../components/dashboard/StudyCharts";
import { DashboardLists } from "../components/dashboard/DashboardLists";
import { SubjectProgressList } from "../components/dashboard/SubjectProgressList";

export function Dashboard() {
  const toast = useToast();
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
      setError("Não foi possível carregar os dados do painel agora.");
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
          setError("Não foi possível carregar os dados do painel agora.");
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

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <Card className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Meu Painel</h1>
          <p className="text-gray-500">
            Acompanhe seu desempenho e estatísticas de estudo.
          </p>
        </div>
        <Link
          to="/focus"
          className="inline-flex items-center gap-2 bg-indigo-600 text-white font-semibold px-4 py-2.5 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Play size={18} />
          Iniciar estudo
        </Link>
      </Card>

      {isEmptyWorkspace ? (
        <EmptyState
          icon={<Sparkles size={24} />}
          title="Bem-vindo ao StudyApp!"
          description="Você ainda não tem disciplinas ou sessões registradas. Comece criando seu semestre e matérias ou carregue dados de demonstração para explorar o painel."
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
