import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Circle,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import type { Subject, Topic } from "../../types/subject";
import { getSubjectColor } from "../../utils/subjectColors";
import { Card } from "../ui";

interface SubjectCardProps {
  subject: Subject;
  isExpanded: boolean;
  topics: Topic[];
  onToggleExpand: (subjectId: string) => void;
  onEditSubject: (subject: Subject) => void;
  onDeleteSubject: (subjectId: string) => void;
  onCreateTopic: (subjectId: string) => void;
  onEditTopic: (topic: Topic) => void;
  onDeleteTopic: (topicId: string) => void;
  onToggleTopicStatus: (topic: Topic) => void;
}

export function SubjectCard({
  subject,
  isExpanded,
  topics,
  onToggleExpand,
  onEditSubject,
  onDeleteSubject,
  onCreateTopic,
  onEditTopic,
  onDeleteTopic,
  onToggleTopicStatus,
}: SubjectCardProps) {
  const color = getSubjectColor(subject.color);

  return (
    <Card padding="none" className="overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-6 hover:bg-gray-50 transition-colors">
        <button
          type="button"
          onClick={() => onToggleExpand(subject.id)}
          className="flex items-center gap-3.5 flex-1 text-left cursor-pointer min-w-0"
        >
          <div
            className="p-3 rounded-lg text-white shrink-0"
            style={{ backgroundColor: color }}
          >
            <BookOpen size={22} />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base sm:text-lg font-bold text-gray-900 break-words">
              {subject.name}
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 truncate mt-0.5">
              {[
                subject.code,
                subject.professor ? `Prof: ${subject.professor}` : null,
              ]
                .filter(Boolean)
                .join(" • ") || "Sem código/professor"}
            </p>
          </div>
        </button>

        <div className="flex items-center justify-end gap-1.5 shrink-0 pt-2 border-t border-gray-100 sm:pt-0 sm:border-t-0">
          <Link
            to={`/subjects/${subject.id}`}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
            title="Abrir painel da disciplina"
          >
            Detalhes
            <ArrowUpRight size={14} />
          </Link>
          <button
            type="button"
            onClick={() => onEditSubject(subject)}
            className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
            title="Editar disciplina"
          >
            <Pencil size={18} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDeleteSubject(subject.id);
            }}
            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
            title="Excluir disciplina"
          >
            <Trash2 size={18} />
          </button>
          <button
            type="button"
            onClick={() => onToggleExpand(subject.id)}
            className="text-gray-400 cursor-pointer p-2"
            aria-label={isExpanded ? "Recolher conteúdos" : "Expandir conteúdos"}
          >
            {isExpanded ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="bg-gray-50 p-6 border-t border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider">
              Conteúdos
            </h3>
            <button
              type="button"
              onClick={() => onCreateTopic(subject.id)}
              className="flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-700 font-medium cursor-pointer"
            >
              <Plus size={16} />
              Novo Conteúdo
            </button>
          </div>

          {topics.length === 0 ? (
            <p className="text-sm text-gray-500">Nenhum conteúdo cadastrado.</p>
          ) : (
            <div className="space-y-3">
              {topics.map((topic) => {
                const isCompleted = topic.status === "COMPLETED";
                return (
                  <div
                    key={topic.id}
                    className={`w-full flex items-center gap-3 p-4 rounded-lg border transition-all group ${
                      isCompleted
                        ? "bg-gray-100 border-gray-200"
                        : "bg-white border-gray-200 shadow-sm hover:border-indigo-300"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onToggleTopicStatus(topic)}
                      className="shrink-0 text-gray-400 transition-colors cursor-pointer"
                    >
                      {isCompleted ? (
                        <CheckCircle
                          className="text-green-500 group-hover:text-green-600"
                          size={24}
                        />
                      ) : (
                        <Circle className="group-hover:text-indigo-500" size={24} />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleTopicStatus(topic)}
                      className="flex-1 text-left cursor-pointer min-w-0"
                    >
                      <p
                        className={`font-medium transition-colors ${
                          isCompleted
                            ? "text-gray-500 line-through"
                            : "text-gray-800 group-hover:text-indigo-700"
                        }`}
                      >
                        {topic.name}
                      </p>
                      {topic.description && (
                        <p className="text-sm text-gray-500 mt-0.5">
                          {topic.description}
                        </p>
                      )}
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditTopic(topic)}
                        className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                        title="Editar conteúdo"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTopic(topic.id)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        title="Excluir conteúdo"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
