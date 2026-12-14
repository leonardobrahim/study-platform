import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  BookOpen,
  Calendar,
  CheckCircle,
  Clock,
  Play,
  RotateCw,
} from "lucide-react";
import { reviewService } from "../services/reviewService";
import type { Review, ReviewDifficulty } from "../types/review";
import { getSubjectColor } from "../utils/subjectColors";
import { useToast } from "../hooks/useToast";
import { useTimer } from "../hooks/useTimer";
import { Badge, Button, Card, EmptyState, PageSkeleton } from "../components/ui";

const DIFFICULTY_OPTIONS: {
  value: ReviewDifficulty;
  label: string;
  hint: string;
  className: string;
}[] = [
  {
    value: "EASY",
    label: "Fácil",
    hint: "Avança 2 níveis",
    className:
      "bg-green-50 text-green-700 border-green-200 hover:bg-green-100",
  },
  {
    value: "MEDIUM",
    label: "Médio",
    hint: "Próximo intervalo",
    className:
      "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100",
  },
  {
    value: "HARD",
    label: "Difícil",
    hint: "Reforça mais cedo",
    className: "bg-red-50 text-red-700 border-red-200 hover:bg-red-100",
  },
];

export function Reviews() {
  const toast = useToast();
  const navigate = useNavigate();
  const { startTimer } = useTimer();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [completingId, setCompletingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadReviews() {
      try {
        const data = await reviewService.getReviews("PENDING");
        if (active) setReviews(data);
      } catch {
        if (active) toast.error("Não foi possível carregar suas revisões.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadReviews();
    return () => {
      active = false;
    };
  }, [toast]);

  async function handleComplete(id: string, difficulty: ReviewDifficulty) {
    setCompletingId(id);
    try {
      const updated = await reviewService.updateReview(id, {
        status: "COMPLETED",
        difficulty,
      });
      const refreshed = await reviewService.getReviews("PENDING");
      setReviews(refreshed);

      if (updated.next_review_due_date) {
        const nextDate = new Date(
          updated.next_review_due_date,
        ).toLocaleDateString("pt-BR");
        toast.success(
          `Revisão concluída! Próxima agendada para ${nextDate}.`,
        );
      } else {
        toast.success("Revisão concluída!");
      }
    } catch {
      toast.error("Não foi possível concluir a revisão.");
    } finally {
      setCompletingId(null);
    }
  }

  async function handleStartFocus(review: Review) {
    const subjectId = review.topic.subject?.id ?? review.topic.subject_id;
    if (!subjectId) return;
    const started = await startTimer(subjectId, review.topic_id);
    if (started) {
      navigate("/focus");
    }
  }

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayEnd = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
  );

  const overdue = reviews.filter((r) => new Date(r.due_date) < todayStart);
  const today = reviews.filter((r) => {
    const d = new Date(r.due_date);
    return d >= todayStart && d <= todayEnd;
  });
  const upcoming = reviews.filter((r) => new Date(r.due_date) > todayEnd);

  function renderReviewCard(review: Review, isOverdue: boolean) {
    const subject = review.topic.subject;
    const subjectColor = subject ? getSubjectColor(subject.color) : "#4f46e5";
    const isBusy = completingId === review.id;

    return (
      <div
        key={review.id}
        className={`bg-white border rounded-xl p-4 shadow-sm flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between ${
          isOverdue ? "border-red-200 bg-red-50/30" : "border-gray-200"
        }`}
        style={{
          borderLeftWidth: "4px",
          borderLeftColor: subjectColor,
        }}
      >
        <div className="flex items-start gap-4 min-w-0">
          <div
            className="p-3 rounded-lg text-white shrink-0"
            style={{ backgroundColor: subjectColor }}
          >
            <RotateCw size={22} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold text-gray-900 truncate">
                {review.topic.name}
              </h3>
              {subject && (
                <span
                  className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-md border"
                  style={{
                    backgroundColor: `${subjectColor}15`,
                    borderColor: `${subjectColor}40`,
                    color: subjectColor,
                  }}
                >
                  {subject.name}
                </span>
              )}
              <Badge variant="neutral">Intervalo {review.interval_days}d</Badge>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 mt-1">
              <span className="flex items-center gap-1">
                <Calendar size={14} />
                Revisão #{review.review_number}
              </span>
              <span className="flex items-center gap-1">
                <Clock size={14} />
                {new Date(review.due_date).toLocaleDateString("pt-BR")}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto justify-end shrink-0">
          {(subject?.id || review.topic.subject_id) && (
            <button
              type="button"
              onClick={() => void handleStartFocus(review)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
              title="Iniciar cronômetro focado neste conteúdo"
            >
              <Play size={14} />
              Revisar com Timer
            </button>
          )}
          <div className="flex items-center gap-1.5">
            {DIFFICULTY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                disabled={isBusy}
                onClick={() => void handleComplete(review.id, opt.value)}
                title={`${opt.label}: ${opt.hint}`}
                className={`px-3 py-2 text-xs font-bold rounded-lg border transition-colors cursor-pointer disabled:opacity-50 ${opt.className}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto">
        <PageSkeleton cards={3} />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <Card>
        <h1 className="text-2xl font-bold text-gray-900">
          Revisões Espaçadas
        </h1>
        <p className="text-gray-500 mt-1">
          Conclua cada revisão avaliando a dificuldade (Fácil, Médio ou Difícil)
          para recalcular automaticamente o próximo intervalo (1, 3, 7, 15, 30
          dias).
        </p>
      </Card>

      {reviews.length === 0 ? (
        <EmptyState
          icon={<RotateCw size={24} />}
          title="Nenhuma revisão pendente"
          description="Estude um conteúdo no Timer ou conclua tópicos nas suas disciplinas para agendar revisões espaçadas."
          action={
            <Link to="/subjects">
              <Button>
                <BookOpen size={18} />
                Ir para Disciplinas
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-8">
          {overdue.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-red-600">
                <AlertCircle size={20} />
                <h2 className="text-lg font-bold">Atrasadas</h2>
                <span className="bg-red-100 text-red-700 text-xs py-1 px-2 rounded-full font-semibold">
                  {overdue.length}
                </span>
              </div>
              <div className="grid gap-4">
                {overdue.map((r) => renderReviewCard(r, true))}
              </div>
            </section>
          )}

          <section className="space-y-4">
            <div className="flex items-center gap-2 text-gray-900">
              <CheckCircle size={20} className="text-green-600" />
              <h2 className="text-lg font-bold">Para Hoje</h2>
              <span className="bg-gray-100 text-gray-700 text-xs py-1 px-2 rounded-full font-semibold">
                {today.length}
              </span>
            </div>
            {today.length === 0 ? (
              <Card className="text-center text-gray-500 py-8">
                Você não tem revisões pendentes para hoje. Bom descanso!
              </Card>
            ) : (
              <div className="grid gap-4">
                {today.map((r) => renderReviewCard(r, false))}
              </div>
            )}
          </section>

          {upcoming.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-gray-900">
                <Calendar size={20} className="text-indigo-600" />
                <h2 className="text-lg font-bold">Próximas</h2>
                <span className="bg-gray-100 text-gray-700 text-xs py-1 px-2 rounded-full font-semibold">
                  {upcoming.length}
                </span>
              </div>
              <div className="grid gap-4">
                {upcoming.map((r) => renderReviewCard(r, false))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
