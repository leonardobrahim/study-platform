export type ReviewDifficulty = "EASY" | "MEDIUM" | "HARD";

export interface ReviewSubject {
  id: string;
  name: string;
  color: string | null;
}

export interface ReviewTopic {
  id: string;
  name: string;
  subject_id?: string;
  subject?: ReviewSubject | null;
}

export interface Review {
  id: string;
  user_id: string;
  topic_id: string;
  topic: ReviewTopic;
  due_date: string;
  completed_at: string | null;
  status: "PENDING" | "COMPLETED";
  review_number: number;
  interval_days: number;
  difficulty: ReviewDifficulty | null;
  next_review_due_date?: string | null;
  created_at: string;
}

export interface ReviewUpdate {
  status?: "PENDING" | "COMPLETED";
  completed_at?: string | null;
  difficulty?: ReviewDifficulty;
}
