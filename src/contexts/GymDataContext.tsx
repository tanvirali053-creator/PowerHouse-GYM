import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  DEMO_EXERCISES,
  loadOfflineWorkouts,
  saveOfflineWorkouts,
} from '../data/offlineDemo';
import { apiClient, extractApiError } from '../services/api';
import type {
  Exercise,
  WorkoutExerciseItem,
  WorkoutSession,
  WorkoutSetItem,
} from '../types/gym';
import { useAuth } from './AuthContext';

export interface ActiveWorkoutDraft {
  editingWorkoutId: string | null;
  title: string;
  notes: string;
  startedAt: string;
  exercises: WorkoutExerciseItem[];
}

interface GymDataContextValue {
  exercises: Exercise[];
  workouts: WorkoutSession[];
  isLoadingData: boolean;
  dataError: string | null;
  activeWorkout: ActiveWorkoutDraft | null;
  refreshWorkouts: () => Promise<void>;
  startBlankWorkout: (title?: string) => void;
  addExerciseToWorkout: (exercise: Exercise) => void;
  updateDraftMeta: (patch: { title?: string; notes?: string }) => void;
  removeExerciseFromDraft: (draftExerciseId: string) => void;
  addSetToDraftExercise: (draftExerciseId: string) => void;
  removeSetFromDraftExercise: (draftExerciseId: string, setId: string) => void;
  updateDraftSet: (
    draftExerciseId: string,
    setId: string,
    patch: Partial<Pick<WorkoutSetItem, 'reps' | 'weightKg' | 'completed'>>
  ) => void;
  discardActiveWorkout: () => void;
  saveActiveWorkout: (durationMinutes: number) => Promise<WorkoutSession>;
  loadWorkoutForEditing: (workout: WorkoutSession) => void;
  deleteWorkout: (workoutId: string) => Promise<void>;
}

const GymDataContext = createContext<GymDataContextValue | null>(null);

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function GymDataProvider({ children }: { children: ReactNode }) {
  const { user, isOfflineDemo } = useAuth();
  const [exercises, setExercises] = useState<Exercise[]>(DEMO_EXERCISES);
  const [workouts, setWorkouts] = useState<WorkoutSession[]>([]);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [activeWorkout, setActiveWorkout] = useState<ActiveWorkoutDraft | null>(
    null
  );

  const loadData = useCallback(async () => {
    if (!user) {
      setWorkouts([]);
      setActiveWorkout(null);
      return;
    }

    setIsLoadingData(true);
    setDataError(null);

    if (isOfflineDemo) {
      setExercises(DEMO_EXERCISES);
      setWorkouts(loadOfflineWorkouts());
      setIsLoadingData(false);
      return;
    }

    try {
      const [exRes, woRes] = await Promise.all([
        apiClient.get<{ exercises: Exercise[] }>('/exercises'),
        apiClient.get<{ workouts: WorkoutSession[] }>('/workouts'),
      ]);
      setExercises(
        exRes.data.exercises?.length ? exRes.data.exercises : DEMO_EXERCISES
      );
      setWorkouts(woRes.data.workouts || []);
    } catch (err) {
      setDataError(extractApiError(err, 'Unable to load training data.'));
    } finally {
      setIsLoadingData(false);
    }
  }, [user, isOfflineDemo]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const startBlankWorkout = useCallback((title = 'Strength Training Session') => {
    setActiveWorkout({
      editingWorkoutId: null,
      title,
      notes: '',
      startedAt: new Date().toISOString(),
      exercises: [],
    });
  }, []);

  const addExerciseToWorkout = useCallback((exercise: Exercise) => {
    setActiveWorkout((prev) => {
      const base: ActiveWorkoutDraft = prev ?? {
        editingWorkoutId: null,
        title: `${exercise.muscleGroup} Training`,
        notes: '',
        startedAt: new Date().toISOString(),
        exercises: [],
      };

      const defaultSets: WorkoutSetItem[] = Array.from(
        { length: Math.min(Math.max(exercise.recommendedSets, 1), 4) },
        (_, index) => ({
          id: makeId('set'),
          setNumber: index + 1,
          reps: 10,
          weightKg: exercise.muscleGroup === 'Abs' ? 0 : 20,
          completed: true,
        })
      );

      const nextExercise: WorkoutExerciseItem = {
        id: makeId('we'),
        exerciseId: exercise.id,
        exerciseName: exercise.name,
        muscleGroup: exercise.muscleGroup,
        imageUrl: exercise.imageUrl,
        sets: defaultSets,
      };

      return {
        ...base,
        exercises: [...base.exercises, nextExercise],
      };
    });
  }, []);

  const updateDraftMeta = useCallback(
    (patch: { title?: string; notes?: string }) => {
      setActiveWorkout((prev) => (prev ? { ...prev, ...patch } : prev));
    },
    []
  );

  const removeExerciseFromDraft = useCallback((draftExerciseId: string) => {
    setActiveWorkout((prev) =>
      prev
        ? {
            ...prev,
            exercises: prev.exercises.filter((ex) => ex.id !== draftExerciseId),
          }
        : prev
    );
  }, []);

  const addSetToDraftExercise = useCallback((draftExerciseId: string) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        exercises: prev.exercises.map((ex) => {
          if (ex.id !== draftExerciseId) return ex;
          const lastSet = ex.sets[ex.sets.length - 1];
          const nextSet: WorkoutSetItem = {
            id: makeId('set'),
            setNumber: ex.sets.length + 1,
            reps: lastSet ? lastSet.reps : 10,
            weightKg: lastSet ? lastSet.weightKg : 20,
            completed: true,
          };
          return { ...ex, sets: [...ex.sets, nextSet] };
        }),
      };
    });
  }, []);

  const removeSetFromDraftExercise = useCallback(
    (draftExerciseId: string, setId: string) => {
      setActiveWorkout((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          exercises: prev.exercises.map((ex) => {
            if (ex.id !== draftExerciseId || ex.sets.length <= 1) return ex;
            const filtered = ex.sets
              .filter((s) => s.id !== setId)
              .map((s, idx) => ({ ...s, setNumber: idx + 1 }));
            return { ...ex, sets: filtered };
          }),
        };
      });
    },
    []
  );

  const updateDraftSet = useCallback(
    (
      draftExerciseId: string,
      setId: string,
      patch: Partial<Pick<WorkoutSetItem, 'reps' | 'weightKg' | 'completed'>>
    ) => {
      setActiveWorkout((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          exercises: prev.exercises.map((ex) => {
            if (ex.id !== draftExerciseId) return ex;
            return {
              ...ex,
              sets: ex.sets.map((s) =>
                s.id === setId ? { ...s, ...patch } : s
              ),
            };
          }),
        };
      });
    },
    []
  );

  const discardActiveWorkout = useCallback(() => {
    setActiveWorkout(null);
  }, []);

  const saveActiveWorkout = useCallback(
    async (durationMinutes: number): Promise<WorkoutSession> => {
      if (!activeWorkout || activeWorkout.exercises.length === 0) {
        throw new Error('Add at least one exercise before saving your workout.');
      }

      const payload = {
        title: activeWorkout.title.trim() || 'Strength Session',
        notes: activeWorkout.notes.trim(),
        startedAt: activeWorkout.startedAt,
        completedAt: new Date().toISOString(),
        durationMinutes: Math.max(1, Math.round(durationMinutes)),
        exercises: activeWorkout.exercises.map((ex) => ({
          exerciseId: ex.exerciseId,
          sets: ex.sets.map((s) => ({
            reps: Math.max(0, Math.round(s.reps)),
            weightKg: Math.max(0, Math.round(s.weightKg * 10) / 10),
            completed: s.completed,
          })),
        })),
      };

      if (isOfflineDemo) {
        const totalSets = activeWorkout.exercises.reduce(
          (acc, ex) => acc + ex.sets.length,
          0
        );
        const totalVolumeKg = activeWorkout.exercises.reduce(
          (acc, ex) =>
            acc +
            ex.sets.reduce(
              (sAcc, s) => sAcc + (s.completed ? s.reps * s.weightKg : 0),
              0
            ),
          0
        );

        const session: WorkoutSession = {
          id: activeWorkout.editingWorkoutId || makeId('demo-w'),
          title: payload.title,
          notes: payload.notes,
          startedAt: payload.startedAt,
          completedAt: payload.completedAt,
          durationMinutes: payload.durationMinutes,
          createdAt: payload.completedAt,
          totalSets,
          totalVolumeKg: Math.round(totalVolumeKg * 10) / 10,
          exercises: activeWorkout.exercises,
        };

        const nextWorkouts = activeWorkout.editingWorkoutId
          ? workouts.map((w) => (w.id === session.id ? session : w))
          : [session, ...workouts];

        saveOfflineWorkouts(nextWorkouts);
        setWorkouts(nextWorkouts);
        setActiveWorkout(null);
        return session;
      }

      try {
        let saved: WorkoutSession;
        if (activeWorkout.editingWorkoutId) {
          const res = await apiClient.put<{ workout: WorkoutSession }>(
            `/workouts/${activeWorkout.editingWorkoutId}`,
            payload
          );
          saved = res.data.workout;
          setWorkouts((prev) =>
            prev.map((w) => (w.id === saved.id ? saved : w))
          );
        } else {
          const res = await apiClient.post<{ workout: WorkoutSession }>(
            '/workouts',
            payload
          );
          saved = res.data.workout;
          setWorkouts((prev) => [saved, ...prev]);
        }
        setActiveWorkout(null);
        return saved;
      } catch (err) {
        throw new Error(extractApiError(err, 'Failed to save workout.'));
      }
    },
    [activeWorkout, isOfflineDemo, workouts]
  );

  const loadWorkoutForEditing = useCallback((workout: WorkoutSession) => {
    setActiveWorkout({
      editingWorkoutId: workout.id,
      title: workout.title,
      notes: workout.notes,
      startedAt: workout.startedAt,
      exercises: workout.exercises.map((ex) => ({
        ...ex,
        id: makeId('we'),
        sets: ex.sets.map((s) => ({ ...s, id: makeId('set') })),
      })),
    });
  }, []);

  const deleteWorkout = useCallback(
    async (workoutId: string) => {
      if (isOfflineDemo) {
        const next = workouts.filter((w) => w.id !== workoutId);
        saveOfflineWorkouts(next);
        setWorkouts(next);
        return;
      }

      try {
        await apiClient.delete(`/workouts/${workoutId}`);
        setWorkouts((prev) => prev.filter((w) => w.id !== workoutId));
      } catch (err) {
        throw new Error(extractApiError(err, 'Unable to delete workout.'));
      }
    },
    [isOfflineDemo, workouts]
  );

  return (
    <GymDataContext.Provider
      value={{
        exercises,
        workouts,
        isLoadingData,
        dataError,
        activeWorkout,
        refreshWorkouts: loadData,
        startBlankWorkout,
        addExerciseToWorkout,
        updateDraftMeta,
        removeExerciseFromDraft,
        addSetToDraftExercise,
        removeSetFromDraftExercise,
        updateDraftSet,
        discardActiveWorkout,
        saveActiveWorkout,
        loadWorkoutForEditing,
        deleteWorkout,
      }}
    >
      {children}
    </GymDataContext.Provider>
  );
}

export function useGymData(): GymDataContextValue {
  const ctx = useContext(GymDataContext);
  if (!ctx) {
    throw new Error('useGymData must be used inside GymDataProvider');
  }
  return ctx;
}
