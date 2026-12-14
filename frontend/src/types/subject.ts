import type { Assessment } from "./assessment";
import type { StudySession } from "./session";
import type { Task } from "./task";

export interface Subject {
  id: string;
  name: string;
  semester_id: string;
  code: string | null;
  professor: string | null;
  description: string | null;
  color: string;
  passing_grade: number;
}

export interface Topic {
  id: string;
  name: string;
  description: string | null;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
  subject_id: string;
}

export interface SubjectOverview {
  subject: Subject;
  topics: Topic[];
  tasks: Task[];
  assessments: Assessment[];
  total_studied_seconds: number;
  recent_sessions: StudySession[];
}
