export interface SubjectProgress {
  subject_id: string;
  name: string;
  color: string | null;
  progress_percentage: number;
}

export interface TaskSummary {
  id: string;
  title: string;
  due_date: string | null;
}

export interface SessionSummary {
  id: string;
  subject_name: string;
  duration: number | null;
  start_time: string;
}

export interface StudyTimeBySubject {
  subject_name: string;
  color: string | null;
  time_seconds: number;
}

export interface StudyTimeByDay {
  date: string;
  time_seconds: number;
}

export interface ReviewsSummary {
  pending_today: number;
  overdue: number;
  upcoming: number;
}

export interface PriorityStudyItem {
  id: string;
  kind: "REVIEW" | "ASSESSMENT" | "TASK";
  title: string;
  subtitle: string;
  urgency_label: string;
  subject_id: string | null;
  subject_name: string | null;
  subject_color: string | null;
  topic_id: string | null;
  due_date: string | null;
}

export interface HeatmapDay {
  date: string;
  time_seconds: number;
  level: number;
}

export interface DashboardData {
  total_time_studied_seconds: number;
  pending_tasks_count: number;
  overall_progress_percentage: number;
  subjects_progress: SubjectProgress[];
  next_tasks: TaskSummary[];
  recent_sessions: SessionSummary[];
  study_time_by_subject: StudyTimeBySubject[];
  study_time_last_7_days: StudyTimeByDay[];
  reviews_summary: ReviewsSummary;
  study_queue: PriorityStudyItem[];
  study_heatmap: HeatmapDay[];
}
