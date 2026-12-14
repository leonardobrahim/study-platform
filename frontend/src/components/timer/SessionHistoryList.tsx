import { BookOpen, Clock, Trash2 } from "lucide-react";
import type { StudySession } from "../../types/session";
import type { Subject, Topic } from "../../types/subject";
import { Card, EmptyState } from "../ui";

interface SessionHistoryListProps {
  sessions: StudySession[];
  subjects: Subject[];
  topics: Topic[];
  onDeleteSession?: (sessionId: string) => void;
  limit?: number;
}

function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  if (hours === 0) return `${minutes}min`;
  return `${hours}h${minutes > 0 ? ` ${minutes}min` : ""}`;
}

function formatDayLabel(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  if (isSameDay(date, today)) return "Hoje";
  if (isSameDay(date, yesterday)) return "Ontem";
  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: today.getFullYear() !== date.getFullYear() ? "numeric" : undefined,
  });
}

export function SessionHistoryList({
  sessions,
  subjects,
  topics,
  onDeleteSession,
  limit,
}: SessionHistoryListProps) {
  const subjectMap: Record<string, Subject> = {};
  subjects.forEach((s) => {
    subjectMap[s.id] = s;
  });

  const topicMap: Record<string, Topic> = {};
  topics.forEach((t) => {
    topicMap[t.id] = t;
  });

  const finishedSessions = sessions
    .filter((s) => s.end_time && s.duration !== null && s.duration > 0)
    .sort(
      (a, b) =>
        new Date(b.start_time).getTime() - new Date(a.start_time).getTime(),
    );

  const visibleSessions = limit
    ? finishedSessions.slice(0, limit)
    : finishedSessions;

  if (visibleSessions.length === 0) {
    return (
      <EmptyState
        icon={<Clock size={24} />}
        title="Nenhuma sessão finalizada ainda"
        description="Inicie o cronômetro ou registre manualmente uma sessão para construir seu histórico."
      />
    );
  }

  const groups: { label: string; sessions: StudySession[] }[] = [];
  visibleSessions.forEach((session) => {
    const label = formatDayLabel(session.start_time);
    const existingGroup = groups.find((g) => g.label === label);
    if (existingGroup) {
      existingGroup.sessions.push(session);
    } else {
      groups.push({ label, sessions: [session] });
    }
  });

  return (
    <div className="space-y-6">
      {groups.map((group) => {
        const groupSeconds = group.sessions.reduce(
          (sum, s) => sum + (s.duration ?? 0),
          0,
        );
        return (
          <div key={group.label}>
            <div className="flex items-center justify-between mb-3 px-1">
              <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                {group.label}
              </h2>
              <span className="text-xs font-semibold text-gray-400">
                {formatDuration(groupSeconds)}
              </span>
            </div>

            <Card padding="none" className="divide-y divide-gray-100">
              {group.sessions.map((session) => {
                const subject = subjectMap[session.subject_id];
                const topic = session.topic_id
                  ? topicMap[session.topic_id]
                  : null;

                return (
                  <div
                    key={session.id}
                    className="p-4 flex items-center gap-4 hover:bg-gray-50/70 transition-colors"
                  >
                    <div
                      className="p-3 rounded-lg text-white shrink-0"
                      style={{
                        backgroundColor: subject?.color || "#4f46e5",
                      }}
                    >
                      <BookOpen size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-900 truncate">
                        {subject?.name ?? "Disciplina removida"}
                      </p>
                      {topic && (
                        <p className="text-sm text-gray-500 truncate">
                          {topic.name}
                        </p>
                      )}
                      {session.notes && (
                        <p className="text-sm text-gray-400 mt-1 italic truncate">
                          "{session.notes}"
                        </p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-indigo-600">
                        {formatDuration(session.duration ?? 0)}
                      </p>
                      <p className="text-xs text-gray-400">
                        {new Date(session.start_time).toLocaleTimeString(
                          "pt-BR",
                          {
                            hour: "2-digit",
                            minute: "2-digit",
                          },
                        )}
                      </p>
                    </div>
                    {onDeleteSession && (
                      <button
                        type="button"
                        onClick={() => onDeleteSession(session.id)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer shrink-0"
                        title="Excluir sessão"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                );
              })}
            </Card>
          </div>
        );
      })}
    </div>
  );
}
