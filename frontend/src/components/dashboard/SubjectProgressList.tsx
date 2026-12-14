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
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-brand-100 text-brand-700 p-2 rounded-xl">
          <BookOpen size={20} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-900">Rumo à aprovação</h3>
          <p className="text-xs text-gray-500">
            Conteúdos concluídos em cada disciplina.
          </p>
        </div>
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
                    style={{ backgroundColor: subject.color || "#0f766e" }}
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
                    backgroundColor: subject.color || "#0f766e",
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
