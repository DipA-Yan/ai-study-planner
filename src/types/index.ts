export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type TaskStatus = 'pending' | 'completed' | 'skipped';
export type TaskDifficulty = 'easy' | 'medium' | 'hard' | null;

export interface UserProfile {
  id?: string;
  name: string;
  goal: string;
  skillLevel: SkillLevel;
  dailyMinutes: number;
  durationDays: number;
  startDate: string;
}

export interface Task {
  id: string;
  title: string;
  estimatedMinutes: number;
  status: TaskStatus;
  difficulty: TaskDifficulty;
  plan_id?: string;
  createdAt: string;
}

export interface DayPlan {
  id?: string; // DB UUID
  dayNumber: number;
  date: string;
  topic: string;
  tasks: Task[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface WeeklyFeedback {
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  generatedAt: string;
}
