import { useMemo, useState } from 'react';
import {
  Check,
  ChevronRight,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { useGymData } from '../contexts/GymDataContext';
import type { Exercise, MuscleGroup } from '../types/gym';
import { ExerciseMedia } from './ExerciseMedia';

interface ExerciseLibraryViewProps {
  selectedGroup: MuscleGroup | 'All';
  onChangeGroup: (group: MuscleGroup | 'All') => void;
  onGoToTracker: () => void;
}

const FILTER_GROUPS: Array<MuscleGroup | 'All'> = [
  'All',
  'Chest',
  'Back',
  'Shoulders',
  'Arms',
  'Legs',
  'Abs',
];

export function ExerciseLibraryView({
  selectedGroup,
  onChangeGroup,
  onGoToTracker,
}: ExerciseLibraryViewProps) {
  const { exercises, addExerciseToWorkout } = useGymData();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeExercise, setActiveExercise] = useState<Exercise | null>(null);
  const [addedFeedbackId, setAddedFeedbackId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return exercises.filter((ex) => {
      const matchesGroup =
        selectedGroup === 'All' || ex.muscleGroup === selectedGroup;
      if (!matchesGroup) return false;
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.targetMuscles.toLowerCase().includes(q) ||
        ex.equipment.toLowerCase().includes(q) ||
        ex.muscleGroup.toLowerCase().includes(q)
      );
    });
  }, [exercises, selectedGroup, searchQuery]);

  const handleAdd = (exercise: Exercise) => {
    addExerciseToWorkout(exercise);
    setAddedFeedbackId(exercise.id);
    window.setTimeout(() => {
      setAddedFeedbackId((prev) => (prev === exercise.id ? null : prev));
    }, 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Exercise Library
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Browse movements across Chest, Back, Shoulders, Arms, Legs, and Abs.
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search exercise, muscle, equipment..."
            aria-label="Search exercises"
            className="w-full min-h-[44px] rounded-xl border border-white/12 bg-[#12141A] pl-10 pr-4 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Interactive Muscle Group Filter Bar */}
      <div
        role="tablist"
        aria-label="Filter exercises by muscle group"
        className="flex items-center gap-1.5 overflow-x-auto pb-1"
      >
        {FILTER_GROUPS.map((group) => {
          const active = selectedGroup === group;
          return (
            <button
              key={group}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeGroup(group)}
              className={`min-h-[40px] rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-red-600 text-white'
                  : 'bg-[#12141A] text-zinc-400 border border-white/10 hover:text-white'
              }`}
            >
              {group}
            </button>
          );
        })}
      </div>

      {/* Results Count */}
      <p className="text-xs text-zinc-400 tabular-nums">
        Showing {filtered.length} of {exercises.length} exercises
      </p>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-[#12141A] p-10 text-center">
          <p className="text-base font-semibold text-white">
            No matching exercises found
          </p>
          <p className="mt-1 text-sm text-zinc-400">
            Try clearing your search or selecting a different muscle group.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              onChangeGroup('All');
            }}
            className="mt-4 min-h-[44px] rounded-xl border border-white/15 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((ex) => {
            const justAdded = addedFeedbackId === ex.id;
            return (
              <article
                key={ex.id}
                className="group rounded-2xl border border-white/10 bg-[#12141A] overflow-hidden flex flex-col justify-between"
              >
                <button
                  type="button"
                  onClick={() => setActiveExercise(ex)}
                  className="text-left focus-visible:outline-2 focus-visible:outline-red-500"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    <ExerciseMedia
                      imageUrl={ex.imageUrl}
                      name={ex.name}
                      muscleGroup={ex.muscleGroup}
                      className="h-full w-full transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="p-5 pb-3">
                    <p className="text-xs text-zinc-400">
                      {ex.muscleGroup} · {ex.equipment} · {ex.difficulty}
                    </p>
                    <h2 className="mt-1.5 font-display text-lg font-bold text-white group-hover:text-red-400 transition-colors">
                      {ex.name}
                    </h2>
                    <p className="mt-2 text-sm text-zinc-400 line-clamp-2 leading-relaxed">
                      {ex.description}
                    </p>
                  </div>
                </button>

                <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3 border-t border-white/5">
                  <span className="font-mono text-xs text-zinc-400 tabular-nums">
                    {ex.recommendedSets} × {ex.recommendedReps}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveExercise(ex)}
                      className="min-h-[40px] inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/5 transition-colors"
                    >
                      Details
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAdd(ex)}
                      className={`min-h-[40px] inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        justAdded
                          ? 'bg-emerald-600 text-white'
                          : 'bg-red-600 text-white hover:bg-red-500'
                      }`}
                    >
                      {justAdded ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Added
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          Add
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Exercise Details Modal */}
      {activeExercise && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="exercise-detail-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl border border-white/12 bg-[#12141A] shadow-2xl">
            <div className="relative aspect-[16/10] w-full">
              <ExerciseMedia
                imageUrl={activeExercise.imageUrl}
                name={activeExercise.name}
                muscleGroup={activeExercise.muscleGroup}
                className="h-full w-full"
              />
              <button
                type="button"
                onClick={() => setActiveExercise(null)}
                aria-label="Close exercise details"
                className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black transition-colors"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div>
                <p className="text-xs font-medium text-red-400">
                  {activeExercise.muscleGroup} · {activeExercise.equipment} ·{' '}
                  {activeExercise.difficulty}
                </p>
                <h2
                  id="exercise-detail-title"
                  className="mt-1.5 font-display text-2xl font-bold text-white"
                >
                  {activeExercise.name}
                </h2>
                <p className="mt-2 text-sm text-zinc-300 leading-relaxed">
                  {activeExercise.description}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-y border-white/10 py-4">
                <div>
                  <p className="text-xs text-zinc-400">Target Muscles</p>
                  <p className="mt-1 text-sm font-medium text-white">
                    {activeExercise.targetMuscles}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-400">Recommended Volume</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-white tabular-nums">
                    {activeExercise.recommendedSets} sets ×{' '}
                    {activeExercise.recommendedReps} reps
                  </p>
                </div>
              </div>

              <div>
                <h3 className="font-display text-base font-semibold text-white">
                  Execution Instructions
                </h3>
                <ol className="mt-3 space-y-3">
                  {activeExercise.instructions.map((step, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-sm text-zinc-300 leading-relaxed"
                    >
                      <span className="font-mono text-xs font-semibold text-red-400 mt-0.5 shrink-0 tabular-nums">
                        0{idx + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    handleAdd(activeExercise);
                    setActiveExercise(null);
                    onGoToTracker();
                  }}
                  className="flex-1 min-h-[48px] rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-500 transition-colors flex items-center justify-center gap-2"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add to Active Workout
                </button>
                <button
                  type="button"
                  onClick={() => setActiveExercise(null)}
                  className="min-h-[48px] rounded-xl border border-white/12 px-5 py-3 text-sm font-medium text-zinc-300 hover:bg-zinc-800 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
