import { Calendar, FileText, Pencil, Target, Trash2 } from "lucide-react";
import type { Assessment } from "../../types/assessment";
import type { Topic } from "../../types/subject";
import { getSubjectColor } from "../../utils/subjectColors";
import { Badge, Card } from "../ui";

interface AssessmentCardProps {
  assessment: Assessment;
  subjectName: string;
  subjectColor?: string | null;
  passingGrade?: number;
  onEdit: (assessment: Assessment) => void;
  onDelete: (id: string) => void;
}

function calculatePreparation(topics: Topic[]): number {
  if (topics.length === 0) return 0;
  const completed = topics.filter((t) => t.status === "COMPLETED").length;
  return Math.round((completed / topics.length) * 100);
}

export function AssessmentCard({
  assessment,
  subjectName,
  subjectColor,
  passingGrade = 6,
  onEdit,
  onDelete,
}: AssessmentCardProps) {
  const prep = calculatePreparation(assessment.topics);
  const resolvedColor = getSubjectColor(
    subjectColor ?? assessment.subject?.color,
  );
  const hasGrade =
    assessment.grade !== null && assessment.grade !== undefined;

  return (
    <Card
      padding="sm"
      className="p-5 border-gray-200 hover:border-indigo-300 hover:shadow-md transition-all flex flex-col gap-3"
    >
      <div className="flex justify-between items-start gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <Badge variant={assessment.type === "PROVA" ? "danger" : "info"}>
              {assessment.type === "PROVA" ? "Prova" : "Trabalho"}
            </Badge>
            <span
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-md border"
              style={{
                backgroundColor: `${resolvedColor}15`,
                borderColor: `${resolvedColor}40`,
                color: resolvedColor,
              }}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: resolvedColor }}
              />
              {subjectName}
            </span>
            <Badge variant="neutral">Peso {assessment.weight}</Badge>
            {hasGrade && (
              <Badge
                variant={
                  assessment.grade! >= passingGrade ? "success" : "warning"
                }
              >
                Nota: {assessment.grade!.toFixed(1)}
              </Badge>
            )}
          </div>
          <h3 className="text-lg font-bold text-gray-900 truncate">
            {assessment.title}
          </h3>
          {assessment.date && (
            <span className="flex items-center gap-1 text-sm text-gray-500 mt-1">
              <Calendar size={14} />
              {new Date(assessment.date).toLocaleDateString("pt-BR")} às{" "}
              {new Date(assessment.date).toLocaleTimeString("pt-BR", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          )}
        </div>
        <div className="flex gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(assessment)}
            className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
            title="Editar"
          >
            <Pencil size={18} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(assessment.id)}
            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
            title="Excluir"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      <div className="mt-1 p-3 bg-gray-50 rounded-lg border border-gray-100">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-gray-500 flex items-center gap-1">
            <FileText size={14} /> Conteúdos ({assessment.topics.length})
          </span>
          <span className="text-xs font-bold flex items-center gap-1 text-indigo-600">
            <Target size={14} /> Preparação: {prep}%
          </span>
        </div>

        <div className="w-full bg-gray-200 rounded-full h-1.5 mb-3">
          <div
            className={`h-1.5 rounded-full transition-all ${
              prep === 100 ? "bg-green-500" : "bg-indigo-600"
            }`}
            style={{ width: `${prep}%` }}
          />
        </div>

        <ul className="space-y-1">
          {assessment.topics.map((t) => (
            <li key={t.id} className="text-sm flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  t.status === "COMPLETED"
                    ? "bg-green-500"
                    : t.status === "IN_PROGRESS"
                      ? "bg-yellow-400"
                      : "bg-gray-300"
                }`}
              />
              <span
                className={
                  t.status === "COMPLETED"
                    ? "text-gray-400 line-through"
                    : "text-gray-700"
                }
              >
                {t.name}
              </span>
            </li>
          ))}
          {assessment.topics.length === 0 && (
            <li className="text-xs text-gray-400 italic">
              Nenhum conteúdo vinculado.
            </li>
          )}
        </ul>
      </div>
    </Card>
  );
}
