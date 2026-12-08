export type MuscleGroup = 'Chest' | 'Back' | 'Shoulders' | 'Arms' | 'Legs' | 'Abs';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string;
  unitPreference: 'kg' | 'lbs';
  weeklyGoal: number;
  createdAt: string;
}

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  targetMuscles: string;
  equipment: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  instructions: string[];
  recommendedSets: number;
  recommendedReps: string;
}

export interface WorkoutSetItem {
  id: string;
  setNumber: number;
  reps: number;
  weightKg: number;
  completed: boolean;
}

export interface WorkoutExerciseItem {
  id: string;
  exerciseId: string;
  exerciseName: string;
  muscleGroup: MuscleGroup;
  sets: WorkoutSetItem[];
}

export interface WorkoutSession {
  id: string;
  title: string;
  notes: string;
  startedAt: string;
  completedAt: string;
  durationMinutes: number;
  totalSets: number;
  totalVolumeKg: number;
  exercises: WorkoutExerciseItem[];
}
