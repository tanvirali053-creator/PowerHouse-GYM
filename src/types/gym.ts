export type MuscleGroup =
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Arms'
  | 'Legs'
  | 'Abs';

export type WeightUnit = 'kg' | 'lbs';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string;
  unitPreference: WeightUnit;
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
  imageUrl: string;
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
  imageUrl: string;
  sets: WorkoutSetItem[];
}

export interface WorkoutSession {
  id: string;
  title: string;
  notes: string;
  startedAt: string;
  completedAt: string;
  durationMinutes: number;
  createdAt: string;
  totalSets: number;
  totalVolumeKg: number;
  exercises: WorkoutExerciseItem[];
}

export type AppScreen =
  | 'dashboard'
  | 'exercises'
  | 'tracker'
  | 'history'
  | 'profile'
  | 'settings';
