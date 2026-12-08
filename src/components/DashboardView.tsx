import { ArrowRight, Calendar, Dumbbell, Flame, Play, Plus } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useGymData } from '../contexts/GymDataContext';
import type { AppScreen, MuscleGroup } from '../types/gym';

interface DashboardViewProps {
  onNavigate: (screen: AppScreen) => void;
  onSelectMuscleGroup: (group: MuscleGroup) => void;
}

const MUSCLE_GROUPS: Array<{ group: MuscleGroup; focus: string }> = [
  { group: 'Chest', focus: 'Pressing & Pectorals' },
  { group: 'Back', focus: 'Rows & Posterior Pull' },
  { group: 'Shoulders', focus: 'Overhead & Deltoids' },
  { group: 'Arms', focus: 'Biceps & Triceps' },
  { group: 'Legs', focus: 'Squats & Hinges' },
  { group: 'Abs', focus: 'Core & Stability' },
];

export function formatWeight(weightKg: number, unit: 'kg' | 'lbs'): string {
  const value = unit === 'lbs' ? weightKg * 2.20462 : weightKg;
  return `${Math.round(value).toLocaleString()} ${unit}`;
}

export function DashboardView({
  onNavigate,
  onSelectMuscleGroup,
}: DashboardViewProps) {
  const { user } = useAuth();
  const { workouts, exercises, activeWorkout, startBlankWorkout } = useGymData();

  const unit = user?.unitPreference ?? 'kg';
  const weeklyGoal = user?.weeklyGoal ?? 4;

  const firstName = user?.fullName?.split(' ')[0] || 'Athlete';
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  // Weekly stats (last 7 days)
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - 6);
  weekStart.setHours(0, 0, 0, 0);

  const weeklyWorkouts = workouts.filter(
    (w) => new Date(w.completedAt).getTime() >= weekStart.getTime()
  );

  const totalVolumeKg = workouts.reduce((sum, w) => sum + w.totalVolumeKg, 0);
  const totalSets = workouts.reduce((sum, w) => sum + w.totalSets, 0);

  // Build 7-day bar buckets
  const dayBuckets = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    const dayLabel = d.toLocaleDateString(undefined, { weekday: 'short' });
    const sessions = weeklyWorkouts.filter(
      (w) => w.completedAt.slice(0, 10) === key
    );
    const volumeKg = sessions.reduce((s, w) => s + w.totalVolumeKg, 0);
    return {
      key,
      dayLabel,
      count: sessions.length,
      volumeKg,
    };
  });

  const maxBucketVolume = Math.max(
    ...dayBuckets.map((b) => b.volumeKg),
    1000
  );

  const goalRatio = Math.min(1, weeklyWorkouts.length / Math.max(weeklyGoal, 1));

  const handleStartSession = () => {
    if (!activeWorkout) {
      startBlankWorkout();
    }
    onNavigate('tracker');
  };

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#12141A]">
        <div className="grid lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-red-400">
                Training Overview · {weeklyWorkouts.length} of {weeklyGoal} weekly sessions
              </p>
              <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white tracking-tight [text-wrap:balance]">
                {greeting}, {firstName}. Ready to lift?
              </h1>
              <p className="mt-2 text-sm text-zinc-400 max-w-xl leading-relaxed">
                Log your sets, monitor progressive overload across compound lifts,
                and keep every training week on target.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleStartSession}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-500 active:scale-[0.99] transition-all whitespace-nowrap shrink-0"
              >
                {activeWorkout ? (
                  <>
                    <Play className="h-4 w-4" aria-hidden="true" />
                    Resume Active Workout ({activeWorkout.exercises.length})
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Start Workout Session
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onNavigate('exercises')}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-white/12 bg-[#1A1D24] px-4 py-2.5 text-sm font-medium text-zinc-200 hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
              >
                Browse {exercises.length} Exercises
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[190px] lg:min-h-full border-t lg:border-t-0 lg:border-l border-white/10">
            <img
              src="/src/assets/images/hero_powerhouse_gym_1796755443240.jpg"
              alt="PowerHouse GYM floor"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#12141A] via-[#12141A]/35 to-transparent lg:bg-gradient-to-r lg:from-[#12141A] lg:via-[#12141A]/30 lg:to-transparent"
              aria-hidden="true"
            />
          </div>
        </div>
      </section>

      {/* Key Metrics Row */}
      <section aria-label="Training metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-white/10 bg-[#12141A] p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Total Workouts</span>
            <Dumbbell className="h-4 w-4 text-zinc-500" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
            {workouts.length}
          </p>
          <p className="mt-1 text-xs text-zinc-500">All-time sessions logged</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#12141A] p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Weekly Goal</span>
            <Calendar className="h-4 w-4 text-zinc-500" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
            {weeklyWorkouts.length} / {weeklyGoal}
          </p>
          <div className="mt-2 h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-red-600 transition-all"
              style={{ width: `${Math.round(goalRatio * 100)}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#12141A] p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Total Volume</span>
            <Flame className="h-4 w-4 text-red-500" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
            {formatWeight(totalVolumeKg, unit)}
          </p>
          <p className="mt-1 text-xs text-zinc-500">Completed working sets</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#12141A] p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Completed Sets</span>
            <span className="font-mono text-xs text-zinc-500">SETS</span>
          </div>
          <p className="mt-3 font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
            {totalSets}
          </p>
          <p className="mt-1 text-xs text-zinc-500">Across all logged lifts</p>
        </div>
      </section>

      {/* Weekly Summary + Recent Activity Split */}
      <section className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Weekly Volume Bar Chart */}
        <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#12141A] p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                7-Day Training Summary
              </h2>
              <p className="mt-0.5 text-xs text-zinc-400">
                Daily completed volume ({unit})
              </p>
            </div>
            <span className="font-mono text-xs text-zinc-400 tabular-nums">
              {weeklyWorkouts.length} sessions
            </span>
          </div>

          <div className="mt-6 grid grid-cols-7 gap-2 items-end h-40 pt-4">
            {dayBuckets.map((bucket) => {
              const heightPct =
                bucket.volumeKg > 0
                  ? Math.max(16, Math.round((bucket.volumeKg / maxBucketVolume) * 100))
                  : 6;
              return (
                <div
                  key={bucket.key}
                  className="flex flex-col items-center justify-end h-full gap-2"
                >
                  <div className="w-full flex-1 flex items-end justify-center">
                    <div
                      title={`${bucket.dayLabel}: ${formatWeight(bucket.volumeKg, unit)}`}
                      className={`w-full max-w-[28px] rounded-t-md transition-all ${
                        bucket.count > 0 ? 'bg-red-600' : 'bg-zinc-800/80'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-xs text-zinc-400 font-mono">
                    {bucket.dayLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Workouts */}
        <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#12141A] p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                Recent Workout Activity
              </h2>
              <p className="mt-0.5 text-xs text-zinc-400">
                Latest completed sessions
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="min-h-[36px] text-xs font-semibold text-red-400 hover:text-red-300 transition-colors"
            >
              View All History
            </button>
          </div>

          {workouts.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/10 p-6 text-center">
              <p className="text-sm font-medium text-zinc-200">
                No workouts recorded yet
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                Start a session to track exercises, sets, repetitions, and weights.
              </p>
              <button
                type="button"
                onClick={handleStartSession}
                className="mt-4 min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500 transition-colors"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Log First Workout
              </button>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-white/8">
              {workouts.slice(0, 4).map((w) => (
                <div
                  key={w.id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">
                      {w.title}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      {new Date(w.completedAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}{' '}
                      · {w.exercises.length} exercises · {w.durationMinutes} min
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-sm font-semibold text-white tabular-nums">
                      {formatWeight(w.totalVolumeKg, unit)}
                    </p>
                    <p className="text-xs text-zinc-500 tabular-nums">
                      {w.totalSets} sets
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Quick Access Muscle Groups */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Quick Access by Muscle Group
            </h2>
            <p className="text-xs text-zinc-400">
              Jump directly to guided movements and form cues
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {MUSCLE_GROUPS.map((item) => {
            const count = exercises.filter(
              (ex) => ex.muscleGroup === item.group
            ).length;
            return (
              <button
                key={item.group}
                type="button"
                onClick={() => onSelectMuscleGroup(item.group)}
                className="group min-h-[88px] rounded-2xl border border-white/10 bg-[#12141A] p-4 text-left hover:border-red-500/50 hover:bg-[#171A22] transition-colors"
              >
                <p className="font-display text-base font-semibold text-white group-hover:text-red-400 transition-colors">
                  {item.group}
                </p>
                <p className="mt-1 text-xs text-zinc-400 line-clamp-1">
                  {item.focus}
                </p>
                <p className="mt-2 font-mono text-xs text-zinc-500 tabular-nums">
                  {count} movements
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
