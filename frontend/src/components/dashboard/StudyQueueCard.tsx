import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Award, CheckSquare, Flame, Play, RotateCw } from "lucide-react";
import type { PriorityStudyItem } from "../../types/dashboard";
import { getSubjectColor } from "../../utils/subjectColors";
import { useTimer } from "../../hooks/useTimer";
import { Badge, Button, Card } from "../ui";

interface StudyQueueCardProps {
  items: PriorityStudyItem[];
}

function kindBadge(kind: PriorityStudyItem["kind"]) {
  switch (kind) {
    case "REVIEW":
      return (
        <Badge variant="warning">
          <RotateCw size={12} /> Revisão
        </Badge>
      );
    case "ASSESSMENT":
      return (
        <Badge variant="danger">
          <Award size={12} /> Avaliação
        </Badge>
      );
    case "TASK":
      return (
        <Badge variant="indigo">
          <CheckSquare size={12} /> Tarefa
        </Badge>
      );
  }
}

export function StudyQueueCard({ items }: StudyQueueCardProps) {
  const navigate = useNavigate();
  const { startTimer } = useTimer();
  const [startingId, setStartingId] = useState<string | null>(null);

  async function handleStartItem(item: PriorityStudyItem) {
    if (!item.subject_id) {
      navigate("/tasks");
      return;
    }
    setStartingId(item.id);
    try {
      const ok = await startTimer(item.subject_id, item.topic_id);
      if (ok) {
        navigate("/focus");
      }
    } finally {
      setStartingId(null);
    }
  }

  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="bg-amber-100 p-2 rounded-lg text-amber-600">
            <Flame size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              O que estudar agora?
            </h2>
            <p className="text-xs text-gray-500">
              Fila priorizada com revisões pendentes, provas nos próximos 7 dias
              e tarefas urgentes.
            </p>
          </div>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="py-6 text-center text-sm text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-200">
          Tudo em dia por aqui! Nenhuma revisão atrasada, prova próxima ou tarefa
          urgente.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {items.map((item) => {
            const color = item.subject_color
              ? getSubjectColor(item.subject_color)
              : "#4f46e5";

            return (
              <div
                key={`${item.kind}-${item.id}`}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-gray-200 bg-gray-50/60 hover:bg-white hover:border-indigo-200 transition-colors"
                style={{ borderLeftWidth: "4px", borderLeftColor: color }}
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {kindBadge(item.kind)}
                    <span className="text-[11px] font-bold text-gray-500">
                      {item.urgency_label}
                    </span>
                  </div>
                  <p className="font-bold text-gray-900 text-sm truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {item.subtitle}
                  </p>
                </div>

                <Button
                  size="sm"
                  isLoading={startingId === item.id}
                  onClick={() => void handleStartItem(item)}
                  className="shrink-0"
                >
                  <Play size={14} />
                  {item.subject_id ? "Focar" : "Abrir"}
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
