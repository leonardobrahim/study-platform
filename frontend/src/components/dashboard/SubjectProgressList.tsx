import { BookOpen } from "lucide-react";
import type { SubjectProgress } from "../../types/dashboard";
import { Card } from "../ui";

interface SubjectProgressListProps {
  subjectsProgress: SubjectProgress[];
}

export function SubjectProgressList({
  subjectsProgress,
}: SubjectProgressListProps) {
  return (
    <Card>
      <div className="flex items-center gap-2 mb-6">
        <BookOpen className="text-indigo-600" />
        <h3 className="text-lg font-bold text-gray-900">
          Progresso por Disciplina
        </h3>
      </div>

      {subjectsProgress.length === 0 ? (
        <p className="text-gray-500">Nenhuma disciplina cadastrada ainda.</p>
      ) : (
        <div className="space-y-4">
          {subjectsProgress.map((subject) => (
            <div key={subject.subject_id} className="space-y-1.5">
              <div className="flex justify-between items-center text-sm">
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/10"
                    style={{ backgroundColor: subject.color || "#4f46e5" }}
                    title={`Cor: ${subject.name}`}
                  />
                  <span className="font-semibold text-gray-800">
                    {subject.name}
                  </span>
                </div>
                <span className="text-gray-500 font-semibold text-xs">
                  {subject.progress_percentage}%
                </span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                <div
                  className="h-2.5 rounded-full transition-all duration-500"
                  style={{
                    width: `${subject.progress_percentage}%`,
                    backgroundColor: subject.color || "#4f46e5",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
