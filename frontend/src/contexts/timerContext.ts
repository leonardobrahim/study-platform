import { createContext } from "react";
import type { Subject, Topic } from "../types/subject";

export interface TimerContextData {
  subjects: Subject[];
  topics: Topic[];
  selectedSubjectId: string;
  selectedTopicId: string;
  setSelectedSubjectId: (id: string) => void;
  setSelectedTopicId: (id: string) => void;
  elapsedSeconds: number;
  isRunning: boolean;
  isActive: boolean;
  sessionId: string | null;
  activeSubject: Subject | null;
  activeTopic: Topic | null;
  startTimer: (subjectId?: string, topicId?: string | null) => Promise<boolean>;
  pauseTimer: () => void;
  resumeTimer: () => void;
  toggleTimer: () => Promise<void>;
  finishTimer: (notes?: string) => Promise<boolean>;
  refreshCatalog: () => Promise<void>;
}

export const TimerContext = createContext<TimerContextData | undefined>(
  undefined,
);
