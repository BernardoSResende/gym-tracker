export interface Exercise {
  id: number | null; name: string; muscleGroup: string; equipment: string; kind: 'STRENGTH' | 'CARDIO';
  repMin: number; repMax: number; loadIncrementKg: number; notes: string | null; active: boolean;
}
export interface TemplateExercise { id: number; exercise: Exercise; sets: number; repMin: number; repMax: number; targetRir: number; restSeconds: number; }
export interface Template { id: number; code: string; name: string; exercises: TemplateExercise[]; }
export interface Program { id: number; name: string; targetPerWeek: number; description: string; active: boolean; templates: Template[]; }
export interface Suggestion { loadKg: number | null; targetReps: number; action: 'START' | 'INCREASE' | 'REPS' | 'DELOAD'; reason: string; }
export interface SetEntry { id?: number | null; exerciseId: number; exerciseName?: string; setNumber?: number; reps: number; loadKg: number; rir: number | null; warmup: boolean; }
export interface PlannedExercise { item: TemplateExercise; suggestion: Suggestion; lastSets: SetEntry[]; }
export interface NextWorkout { template: Template; exercises: PlannedExercise[]; }
export interface Cardio { id?: number | null; activity: string; durationMin: number; distanceKm: number | null; avgHr: number | null; intensity: 'LIGHT' | 'MODERATE' | 'VIGOROUS' | 'INTERVALS'; }
export interface Session {
  id?: number | null; performedOn: string; templateId: number | null; templateName?: string | null;
  durationMin: number | null; bodyweightKg: number | null; notes: string | null; sets: SetEntry[]; cardio: Cardio[];
}
export interface SessionSummary { id: number; performedOn: string; templateName: string; workingSets: number; volumeKg: number; cardioMin: number; }
export interface HistoryPoint { sessionId: number; date: string; bestE1rm: number; topLoadKg: number; topReps: number; volumeKg: number; sets: number; }
export interface Dashboard { totalSessions: number; sessionsThisWeek: number; cardioMinThisWeek: number; sessionsIntoBlock: number; blockSize: number; unlockedReports: number; nextTemplate: string | null; }
export interface BlockInfo { number: number; from: string; to: string; }
export interface ReportOverview { totalSessions: number; blockSize: number; sessionsIntoNextBlock: number; unlocked: BlockInfo[]; }
export interface ExerciseStats { exerciseId: number; name: string; sessions: number; firstE1rm: number; lastE1rm: number; bestE1rm: number; avgE1rm: number; changePct: number; bestSet: string; volumeKg: number; }
export interface Metrics {
  weeks: number; sessionsPerWeek: number; adherencePct: number; workingSets: number; avgSetsPerSession: number;
  totalVolumeKg: number; avgVolumePerSession: number; cardioSessions: number; cardioMinutes: number;
  cardioMinPerWeek: number; cardioKm: number; avgE1rmChangePct: number; personalRecords: number;
}
export interface Delta { metric: string; current: number; previousAvg: number; changePct: number; }
export interface ExerciseDelta { name: string; currentAvgE1rm: number; previousAvgE1rm: number; changePct: number; }
export interface Report {
  number: number; from: string; to: string; sessions: number; metrics: Metrics; exercises: ExerciseStats[];
  comparison: { previousBlocks: number; metrics: Delta[]; exercises: ExerciseDelta[] } | null; highlights: string[];
}
