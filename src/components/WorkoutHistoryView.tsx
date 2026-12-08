import { useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Edit3,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useGymData } from '../contexts/GymDataContext';
import type { WorkoutSession } from '../types/gym';
import { formatWeight } from './DashboardView';

interface WorkoutHistoryViewProps {
  onEditWorkout: (workout: WorkoutSession) => void;
  onStartNewWorkout: () => void;
}

export function WorkoutHistoryView({
  onEditWorkout,
  onStartNewWorkout,
}: WorkoutHistoryViewProps) {
  const { user } = useAuth();
  const { workouts, deleteWorkout } = useGymData();
  const unit = user?.unitPreference ?? 'kg';

  const [expandedId, setExpandedId] = useState<string | null>(
    workouts[0]?.id ?? null
  );
  const [deleteTarget, setDeleteTarget] = useState<WorkoutSession | null>(null);
  const [deleting, setDeleting] = useState(false);

  const now = Date.now();
  const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
  const weeklySessions = workouts.filter(
    (w) => new Date(w.completedAt).getTime() >= sevenDaysAgo
  );
  const weeklyVolumeKg = weeklySessions.reduce(
    (sum, w) => sum + w.totalVolumeKg,
    0
  );
  const weeklyDurationMin = weeklySessions.reduce(
    (sum, w) => sum + w.durationMinutes,
    0
  );

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteWorkout(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Workout History
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Review past sessions, inspect sets and weights, or update records.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartNewWorkout}
          className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-500 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Workout
        </button>
      </div>

      {/* Weekly Summary Banner */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-2xl border border-white/10 bg-[#12141A] p-5">
        <div>
          <p className="text-xs text-zinc-400">Sessions (Last 7 Days)</p>
          <p className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
            {weeklySessions.length}
          </p>
        </div>
        <div>
          <p className="text-xs text-zinc-400">Weekly Volume</p>
          <p className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
            {formatWeight(weeklyVolumeKg, unit)}
          </p>
        </div>
        <div>
          <p className="text-xs text-zinc-400">Weekly Training Time</p>
          <p className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
            {weeklyDurationMin} min
          </p>
        </div>
      </section>

      {/* Workout List */}
      {workouts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/12 bg-[#12141A] p-10 text-center">
          <Calendar
            className="mx-auto h-8 w-8 text-zinc-500"
            aria-hidden="true"
          />
          <p className="mt-3 text-base font-semibold text-white">
            Your workout log is empty
          </p>
          <p className="mt-1 text-sm text-zinc-400">
            Complete your first session in the Workout Tracker to see it here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {workouts.map((w) => {
            const isExpanded = expandedId === w.id;
            const dateLabel = new Date(w.completedAt).toLocaleDateString(
              undefined,
              {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              }
            );

            return (
              <article
                key={w.id}
                className="rounded-2xl border border-white/10 bg-[#12141A] overflow-hidden"
              >
                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedId(isExpanded ? null : w.id)
                    }
                    className="flex-1 text-left focus-visible:outline-2 focus-visible:outline-red-500"
                  >
                    <p className="text-xs text-zinc-400">
                      {dateLabel} · {w.durationMinutes} min · {w.exercises.length}{' '}
                      exercises
                    </p>
                    <h2 className="mt-1 font-display text-lg font-bold text-white">
                      {w.title}
                    </h2>
                    {w.notes && (
                      <p className="mt-1 text-xs text-zinc-400 line-clamp-1">
                        {w.notes}
                      </p>
                    )}
                  </button>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <div className="text-left sm:text-right">
                      <p className="font-mono text-base font-bold text-white tabular-nums">
                        {formatWeight(w.totalVolumeKg, unit)}
                      </p>
                      <p className="text-xs text-zinc-500 tabular-nums">
                        {w.totalSets} sets
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditWorkout(w)}
                        aria-label={`Edit ${w.title}`}
                        className="flex h-11 w-11 items-center justify-center rounded-xl text-zinc-400 hover:bg-white/5 hover:text-white transition-colors"
                      >
                        <Edit3 className="h-4 w-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteTarget(w)}
                        aria-label={`Delete ${w.title}`}
                        className="flex h-11 w-11 items-center justify-center rounded-xl text-zinc-400 hover:bg-red-950/50 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : w.id)
                        }
                        aria-label={
                          isExpanded ? 'Collapse details' : 'Expand details'
                        }
                        className="flex h-11 w-11 items-center justify-center rounded-xl text-zinc-400 hover:bg-white/5 hover:text-white transition-colors"
                      >
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-white/8 bg-[#0E1015] px-5 py-4 space-y-4">
                    {w.exercises.map((ex) => (
                      <div key={ex.id}>
                        <p className="text-sm font-semibold text-white">
                          {ex.exerciseName}{' '}
                          <span className="text-xs font-normal text-zinc-400">
                            · {ex.muscleGroup}
                          </span>
                        </p>
                        <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {ex.sets.map((s) => (
                            <div
                              key={s.id}
                              className="rounded-lg border border-white/8 bg-[#141720] px-3 py-2 text-xs font-mono tabular-nums"
                            >
                              <span className="text-zinc-500">
                                Set {s.setNumber}:{' '}
                              </span>
                              <span className="text-white font-semibold">
                                {formatWeight(s.weightKg, unit)} × {s.reps}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-workout-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-sm rounded-2xl border border-white/12 bg-[#12141A] p-6">
            <h2
              id="delete-workout-title"
              className="font-display text-lg font-bold text-white"
            >
              Delete workout record?
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              Are you sure you want to permanently remove &ldquo;
              {deleteTarget.title}&rdquo;?
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="min-h-[44px] rounded-xl border border-white/12 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-zinc-800"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-60"
              >
                {deleting && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
