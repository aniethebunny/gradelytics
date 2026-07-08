export interface GradingRecord {
  id: string;
  studentName: string;
  course: string;
  score: number;
  grade: string;
  date: string;
}

export interface RubricCriterion {
  id: string;
  name: string;
  maxScore: number;
  score?: number;
}

export interface GradingResult {
  totalScore: number;
  maxTotalScore: number;
  grade: string;
  criteria: RubricCriterion[];
  strengths: string[];
  improvements: string[];
  references: string[];
}

export interface SyllabusWeek {
  week: number;
  topic: string;
  readings: string[];
  assignments: string[];
  rubric: string[];
}

export interface SyllabusData {
  courseTitle: string;
  department: string;
  academicYear: string;
  duration: number;
  objectives: string;
  weeks: SyllabusWeek[];
}

export interface GradeDistribution {
  grade: string;
  count: number;
  fill: string;
}

export type NavView = 'dashboard' | 'syllabus' | 'grading' | 'analytics';