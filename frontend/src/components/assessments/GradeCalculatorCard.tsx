import { Calculator, CheckCircle2, AlertTriangle } from "lucide-react";
import type { Assessment } from "../../types/assessment";
import type { Subject } from "../../types/subject";
import { getSubjectColor } from "../../utils/subjectColors";
import { Badge, Card } from "../ui";

interface GradeCalculatorCardProps {
  assessments: Assessment[];
  subjects: Subject[];
}

interface SubjectGradeStats {
  subject: Subject;
  totalWeight: number;
  gradedWeight: number;
  remainingWeight: number;
  partialAverage: number | null;
  neededGrade: number | null;
  gradedCount: number;
  totalCount: number;
}

function computeSubjectStats(
  subject: Subject,
  subjectAssessments: Assessment[],
): SubjectGradeStats {
  let totalWeight = 0;
  let gradedWeight = 0;
  let weightedSum = 0;
  let gradedCount = 0;

  for (const assessment of subjectAssessments) {
    const w = assessment.weight > 0 ? assessment.weight : 1;
    totalWeight += w;
    if (assessment.grade !== null && assessment.grade !== undefined) {
      gradedWeight += w;
      weightedSum += assessment.grade * w;
      gradedCount += 1;
    }
  }

  const remainingWeight = Math.max(0, totalWeight - gradedWeight);
  const partialAverage = gradedWeight > 0 ? weightedSum / gradedWeight : null;
  const passing = subject.passing_grade ?? 6;
  const neededGrade =
    remainingWeight > 0
      ? (passing * totalWeight - weightedSum) / remainingWeight
      : null;

  return {
    subject,
    totalWeight,
    gradedWeight,
    remainingWeight,
    partialAverage,
    neededGrade,
    gradedCount,
    totalCount: subjectAssessments.length,
  };
}

export function GradeCalculatorCard({
  assessments,
  subjects,
}: GradeCalculatorCardProps) {
  const statsList: SubjectGradeStats[] = subjects
    .map((subject) => {
      const list = assessments.filter((a) => a.subject_id === subject.id);
      if (list.length === 0) return null;
      return computeSubjectStats(subject, list);
    })
    .filter((item): item is SubjectGradeStats => item !== null);

  if (statsList.length === 0) return null;

  return (
    <Card className="space-y-4">
      <div className="flex items-center gap-2">
        <Calculator className="text-indigo-600" size={20} />
        <div>
          <h2 className="text-lg font-bold text-gray-900">
            Calculadora de Notas
          </h2>
          <p className="text-xs text-gray-500">
            Média parcial ponderada e quanto falta nas avaliações restantes
            para passar direto.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {statsList.map((item) => {
          const color = getSubjectColor(item.subject.color);
          const passing = item.subject.passing_grade ?? 6;

          let guidanceText = "";
          let guidanceTone: "success" | "warning" | "info" = "info";

          if (item.remainingWeight === 0 && item.partialAverage !== null) {
            if (item.partialAverage >= passing) {
              guidanceText = `Todas as notas lançadas! Média final ${item.partialAverage.toFixed(2)} (aprovado).`;
              guidanceTone = "success";
            } else {
              guidanceText = `Todas as notas lançadas. Média final ${item.partialAverage.toFixed(2)} (abaixo de ${passing.toFixed(1)}).`;
              guidanceTone = "warning";
            }
          } else if (item.neededGrade !== null) {
            if (item.neededGrade <= 0) {
              guidanceText =
                "Você já garantiu a média mínima! Mesmo zerando as restantes, passa direto.";
              guidanceTone = "success";
            } else if (item.neededGrade > 10) {
              guidanceText = `Atenção: você precisa de ${item.neededGrade.toFixed(2)} nas restantes para atingir ${passing.toFixed(1)}.`;
              guidanceTone = "warning";
            } else {
              guidanceText = `Você precisa tirar ${item.neededGrade.toFixed(2)} nas avaliações restantes (peso ${item.remainingWeight.toFixed(1)}) para passar direto.`;
              guidanceTone = "info";
            }
          }

          return (
            <div
              key={item.subject.id}
              className="p-4 rounded-xl border border-gray-200 bg-gray-50/70 space-y-2.5"
              style={{ borderLeftWidth: "4px", borderLeftColor: color }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-gray-900 truncate">
                  {item.subject.name}
                </span>
                <Badge variant="neutral">Mínimo: {passing.toFixed(1)}</Badge>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">
                  Média parcial ({item.gradedCount}/{item.totalCount} notas):
                </span>
                <span className="font-bold text-indigo-700 text-base">
                  {item.partialAverage !== null
                    ? item.partialAverage.toFixed(2)
                    : "—"}
                </span>
              </div>

              {guidanceText && (
                <div
                  className={`text-xs font-medium p-2.5 rounded-lg flex items-start gap-2 ${
                    guidanceTone === "success"
                      ? "bg-green-50 text-green-700"
                      : guidanceTone === "warning"
                        ? "bg-amber-50 text-amber-800"
                        : "bg-indigo-50 text-indigo-700"
                  }`}
                >
                  {guidanceTone === "success" ? (
                    <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
                  ) : guidanceTone === "warning" ? (
                    <AlertTriangle size={15} className="shrink-0 mt-0.5" />
                  ) : (
                    <Calculator size={15} className="shrink-0 mt-0.5" />
                  )}
                  <span>{guidanceText}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
