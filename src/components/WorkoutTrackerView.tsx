import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useGymData } from '../contexts/GymDataContext';
import type { MuscleGroup } from '../types/gym';

interface WorkoutTrackerViewProps {
  onSaved: () => void;
}

function kgToDisplay(kg: number, unit: 'kg' | 'lbs'): number {
  if (unit === 'lbs') {
    return Math.round(kg * 2.20462 * 10) / 10;
  }
  return Math.round(kg * 10) / 10;
}

function displayToKg(val: number, unit: 'kg' | 'lbs'): number {
  if (unit === 'lbs') {
    return Math.round((val / 2.20462) * 10) / 10;
  }
  return Math.round(val * 10) / 10;
}

export function WorkoutTrackerView({ onSaved }: WorkoutTrackerViewProps) {
  const { user } = useAuth();
  const {
    exercises,
    activeWorkout,
    startBlankWorkout,
    addExerciseToWorkout,
    updateDraftMeta,
    removeExerciseFromDraft,
    addSetToDraftExercise,
    removeSetFromDraftExercise,
    updateDraftSet,
    discardActiveWorkout,
    saveActiveWorkout,
  } = useGymData();

  const unit = user?.unitPreference ?? 'kg';

  const [elapsedMinutes, setElapsedMinutes] = useState(1);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');
  const [pickerGroup, setPickerGroup] = useState<MuscleGroup | 'All'>('All');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  useEffect(() => {
    if (!activeWorkout) {
      setElapsedMinutes(1);
      return;
    }
    const updateElapsed = () => {
      const diffMs = Date.now() - new Date(activeWorkout.startedAt).getTime();
      setElapsedMinutes(Math.max(1, Math.round(diffMs / 60000)));
    };
    updateElapsed();
    const timer = window.setInterval(updateElapsed, 15000);
    return () => window.clearInterval(timer);
  }, [activeWorkout?.startedAt]);

  const pickerExercises = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    return exercises.filter((ex) => {
      if (pickerGroup !== 'All' && ex.muscleGroup !== pickerGroup) return false;
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.muscleGroup.toLowerCase().includes(q) ||
        ex.equipment.toLowerCase().includes(q)
      );
    });
  }, [exercises, pickerSearch, pickerGroup]);

  const handleSave = async () => {
    setErrorMsg(null);
    setSaving(true);
    try {
      await saveActiveWorkout(elapsedMinutes);
      onSaved();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to save workout.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (!activeWorkout) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#12141A] p-8 sm:p-12 text-center max-w-2xl mx-auto">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-600/15 text-red-500">
          <Plus className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-bold text-white">
          Start a Workout Session
        </h1>
        <p className="mt-2 text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
          Create a live training session to log exercises, sets, repetitions,
          and weights. Your completed session is saved directly to your history.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => startBlankWorkout('Strength Training Session')}
            className="min-h-[48px] rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white hover:bg-red-500 transition-colors"
          >
            Start Blank Workout
          </button>
          <button
            type="button"
            onClick={() => startBlankWorkout('Push Day (Chest & Shoulders)')}
            className="min-h-[48px] rounded-xl border border-white/12 bg-[#171A22] px-5 py-3 text-sm font-medium text-zinc-200 hover:bg-zinc-800 transition-colors"
          >
            Push Day Template
          </button>
          <button
            type="button"
            onClick={() => startBlankWorkout('Pull & Posterior Chain')}
            className="min-h-[48px] rounded-xl border border-white/12 bg-[#171A22] px-5 py-3 text-sm font-medium text-zinc-200 hover:bg-zinc-800 transition-colors"
          >
            Pull Day Template
          </button>
        </div>
      </div>
    );
  }

  const totalDraftSets = activeWorkout.exercises.reduce(
    (sum, ex) => sum + ex.sets.length,
    0
  );
  const completedVolumeKg = activeWorkout.exercises.reduce(
    (sum, ex) =>
      sum +
      ex.sets.reduce(
        (sSum, s) => sSum + (s.completed ? s.reps * s.weightKg : 0),
        0
      ),
    0
  );

  return (
    <div className="space-y-6">
      {/* Header & Session Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-red-400">
            {activeWorkout.editingWorkoutId
              ? 'Editing Saved Workout'
              : 'Active Workout Session'}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
            Workout Tracker
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#12141A] px-3.5 py-2 text-xs text-zinc-300">
            <Clock className="h-4 w-4 text-red-400" aria-hidden="true" />
            <label htmlFor="session-duration" className="sr-only">
              Duration in minutes
            </label>
            <input
              id="session-duration"
              type="number"
              min={1}
              max={600}
              value={elapsedMinutes}
              onChange={(e) =>
                setElapsedMinutes(Math.max(1, Number(e.target.value) || 1))
              }
              className="w-12 bg-transparent font-mono font-semibold text-white tabular-nums focus:outline-none text-right"
            />
            <span className="text-zinc-400">min</span>
          </div>

          <button
            type="button"
            onClick={() => setConfirmDiscard(true)}
            className="min-h-[44px] rounded-xl border border-white/12 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-zinc-800 transition-colors"
          >
            Discard
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-60 transition-colors"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            )}
            {activeWorkout.editingWorkoutId ? 'Update Workout' : 'Finish & Save'}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-950/40 p-4 text-sm text-red-200"
        >
          <AlertCircle
            className="h-4 w-4 shrink-0 text-red-400 mt-0.5"
            aria-hidden="true"
          />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Session Title, Notes, Live Totals */}
      <div className="grid lg:grid-cols-12 gap-4 rounded-2xl border border-white/10 bg-[#12141A] p-5">
        <div className="lg:col-span-5">
          <label
            htmlFor="workout-title"
            className="block text-xs font-medium text-zinc-400 mb-1.5"
          >
            Workout Title
          </label>
          <input
            id="workout-title"
            type="text"
            value={activeWorkout.title}
            onChange={(e) => updateDraftMeta({ title: e.target.value })}
            placeholder="e.g., Upper Body Strength"
            className="w-full min-h-[44px] rounded-xl border border-white/10 bg-[#171A22] px-3.5 py-2 text-sm font-medium text-white focus:border-red-500 focus:outline-none"
          />
        </div>

        <div className="lg:col-span-4">
          <label
            htmlFor="workout-notes"
            className="block text-xs font-medium text-zinc-400 mb-1.5"
          >
            Session Notes
          </label>
          <input
            id="workout-notes"
            type="text"
            value={activeWorkout.notes}
            onChange={(e) => updateDraftMeta({ notes: e.target.value })}
            placeholder="Optional form cues or energy notes"
            className="w-full min-h-[44px] rounded-xl border border-white/10 bg-[#171A22] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
          />
        </div>

        <div className="lg:col-span-3 flex items-center justify-between lg:justify-end gap-6 border-t lg:border-t-0 pt-3 lg:pt-0 border-white/8">
          <div>
            <p className="text-xs text-zinc-400">Total Sets</p>
            <p className="font-mono text-lg font-bold text-white tabular-nums">
              {totalDraftSets}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-400">Volume</p>
            <p className="font-mono text-lg font-bold text-white tabular-nums">
              {Math.round(kgToDisplay(completedVolumeKg, unit)).toLocaleString()}{' '}
              {unit}
            </p>
          </div>
        </div>
      </div>

      {/* Exercise Blocks */}
      {activeWorkout.exercises.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/12 bg-[#12141A] p-8 text-center">
          <p className="text-base font-semibold text-white">
            No exercises added to this session yet
          </p>
          <p className="mt-1 text-sm text-zinc-400">
            Add movements from the exercise picker below to start logging sets.
          </p>
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="mt-4 min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-500 transition-colors"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Exercise
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {activeWorkout.exercises.map((item) => (
            <section
              key={item.id}
              className="rounded-2xl border border-white/10 bg-[#12141A] p-5"
            >
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/8">
                <div>
                  <p className="text-xs text-red-400">{item.muscleGroup}</p>
                  <h2 className="font-display text-lg font-bold text-white">
                    {item.exerciseName}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => removeExerciseFromDraft(item.id)}
                  aria-label={`Remove ${item.exerciseName}`}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-zinc-400 hover:bg-red-950/50 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Sets Table */}
              <div className="mt-4 space-y-2">
                <div className="grid grid-cols-12 gap-2 px-2 text-xs text-zinc-400">
                  <div className="col-span-2">Set</div>
                  <div className="col-span-4">Weight ({unit})</div>
                  <div className="col-span-3">Reps</div>
                  <div className="col-span-3 text-right">Done</div>
                </div>

                {item.sets.map((s) => (
                  <div
                    key={s.id}
                    className={`grid grid-cols-12 gap-2 items-center rounded-xl px-2 py-1.5 transition-colors ${
                      s.completed ? 'bg-[#171A22]' : 'bg-transparent'
                    }`}
                  >
                    <div className="col-span-2 font-mono text-sm font-semibold text-zinc-300 tabular-nums">
                      #{s.setNumber}
                    </div>

                    <div className="col-span-4">
                      <input
                        type="number"
                        min={0}
                        max={2000}
                        step="0.5"
                        aria-label={`Set ${s.setNumber} weight in ${unit}`}
                        value={kgToDisplay(s.weightKg, unit)}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value) || 0);
                          updateDraftSet(item.id, s.id, {
                            weightKg: displayToKg(val, unit),
                          });
                        }}
                        className="w-full min-h-[40px] rounded-lg border border-white/10 bg-[#0E1015] px-3 py-1.5 font-mono text-sm text-white tabular-nums focus:border-red-500 focus:outline-none"
                      />
                    </div>

                    <div className="col-span-3">
                      <input
                        type="number"
                        min={0}
                        max={500}
                        aria-label={`Set ${s.setNumber} repetitions`}
                        value={s.reps}
                        onChange={(e) =>
                          updateDraftSet(item.id, s.id, {
                            reps: Math.max(0, Math.round(Number(e.target.value) || 0)),
                          })
                        }
                        className="w-full min-h-[40px] rounded-lg border border-white/10 bg-[#0E1015] px-3 py-1.5 font-mono text-sm text-white tabular-nums focus:border-red-500 focus:outline-none"
                      />
                    </div>

                    <div className="col-span-3 flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateDraftSet(item.id, s.id, {
                            completed: !s.completed,
                          })
                        }
                        aria-label={
                          s.completed ? 'Mark set incomplete' : 'Mark set complete'
                        }
                        className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
                          s.completed
                            ? 'border-red-600 bg-red-600 text-white'
                            : 'border-white/15 bg-[#0E1015] text-zinc-500 hover:text-white'
                        }`}
                      >
                        <Check className="h-4 w-4" aria-hidden="true" />
                      </button>

                      {item.sets.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            removeSetFromDraftExercise(item.id, s.id)
                          }
                          aria-label={`Remove set ${s.setNumber}`}
                          className="flex h-10 w-8 items-center justify-center rounded-lg text-zinc-500 hover:text-red-400"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => addSetToDraftExercise(item.id)}
                className="mt-3 min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-white/10 px-3.5 py-2 text-xs font-medium text-zinc-300 hover:bg-white/5 hover:text-white transition-colors"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Set
              </button>
            </section>
          ))}

          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="w-full min-h-[48px] rounded-2xl border border-dashed border-white/18 bg-[#12141A] px-5 py-3 text-sm font-semibold text-zinc-200 hover:border-red-500/60 hover:text-white transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="h-4 w-4 text-red-500" aria-hidden="true" />
            Add Another Exercise
          </button>
        </div>
      )}

      {/* Exercise Picker Modal */}
      {pickerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="picker-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
        >
          <div className="w-full max-w-xl max-h-[85vh] flex flex-col rounded-t-3xl sm:rounded-2xl border border-white/12 bg-[#12141A] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <h2 id="picker-title" className="font-display text-lg font-bold text-white">
                Select Exercise
              </h2>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                aria-label="Close exercise picker"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-zinc-400 hover:bg-white/5 hover:text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-4 space-y-3 border-b border-white/8">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  placeholder="Search exercises..."
                  className="w-full min-h-[44px] rounded-xl border border-white/12 bg-[#171A22] pl-10 pr-4 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {(['All', 'Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Abs'] as const).map(
                  (grp) => (
                    <button
                      key={grp}
                      type="button"
                      onClick={() => setPickerGroup(grp)}
                      className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                        pickerGroup === grp
                          ? 'bg-red-600 text-white'
                          : 'bg-[#171A22] text-zinc-400 hover:text-white'
                      }`}
                    >
                      {grp}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-white/8 p-2">
              {pickerExercises.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => {
                    addExerciseToWorkout(ex);
                    setPickerOpen(false);
                  }}
                  className="w-full min-h-[56px] flex items-center justify-between gap-4 rounded-xl px-4 py-3 text-left hover:bg-[#171A22] transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">{ex.name}</p>
                    <p className="text-xs text-zinc-400">
                      {ex.muscleGroup} · {ex.equipment}
                    </p>
                  </div>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-red-600/15 text-red-400 shrink-0">
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Discard Confirmation Dialog */}
      {confirmDiscard && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="discard-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-sm rounded-2xl border border-white/12 bg-[#12141A] p-6">
            <h2 id="discard-title" className="font-display text-lg font-bold text-white">
              Discard current session?
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              Unsaved sets and exercise changes in this draft will be cleared.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDiscard(false)}
                className="min-h-[44px] rounded-xl border border-white/12 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-zinc-800"
              >
                Keep Editing
              </button>
              <button
                type="button"
                onClick={() => {
                  discardActiveWorkout();
                  setConfirmDiscard(false);
                }}
                className="min-h-[44px] rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500"
              >
                Discard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
