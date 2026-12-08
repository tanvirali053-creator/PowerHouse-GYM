import { useState } from 'react';
import {
  Activity,
  Dumbbell,
  History,
  Home,
  LogOut,
  Plus,
  RefreshCw,
  Settings,
  User,
} from 'lucide-react';
import { AuthViews } from './components/AuthViews';
import { DashboardView } from './components/DashboardView';
import { ExerciseLibraryView } from './components/ExerciseLibraryView';
import { ProfileView } from './components/ProfileView';
import { SettingsView } from './components/SettingsView';
import { WorkoutHistoryView } from './components/WorkoutHistoryView';
import { WorkoutTrackerView } from './components/WorkoutTrackerView';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { GymDataProvider, useGymData } from './contexts/GymDataContext';
import type { AppScreen, MuscleGroup } from './types/gym';

const NAV_ITEMS: Array<{
  id: AppScreen;
  label: string;
  shortLabel: string;
  icon: typeof Home;
}> = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: Home },
  { id: 'exercises', label: 'Exercise Library', shortLabel: 'Exercises', icon: Dumbbell },
  { id: 'tracker', label: 'Workout Tracker', shortLabel: 'Track', icon: Activity },
  { id: 'history', label: 'Workout History', shortLabel: 'History', icon: History },
  { id: 'profile', label: 'Profile', shortLabel: 'Profile', icon: User },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];

function AuthenticatedShell() {
  const { user, isOfflineDemo, logout, exitOfflineDemo } = useAuth();
  const {
    activeWorkout,
    isLoadingData,
    dataError,
    refreshWorkouts,
    startBlankWorkout,
    loadWorkoutForEditing,
  } = useGymData();

  const [screen, setScreen] = useState<AppScreen>('dashboard');
  const [selectedMuscleGroup, setSelectedMuscleGroup] = useState<
    MuscleGroup | 'All'
  >('All');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleSelectMuscleGroup = (group: MuscleGroup) => {
    setSelectedMuscleGroup(group);
    setScreen('exercises');
  };

  const handleQuickWorkout = () => {
    if (!activeWorkout) {
      startBlankWorkout();
    }
    setScreen('tracker');
  };

  const handleWorkoutSaved = () => {
    setSavedNotice('Workout session saved to your history.');
    setScreen('history');
    window.setTimeout(() => setSavedNotice(null), 4000);
  };

  const activeNavTitle =
    NAV_ITEMS.find((item) => item.id === screen)?.label || 'Dashboard';

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-zinc-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-white/10 bg-[#0E1015]">
        <div className="flex h-16 items-center gap-3 px-6 border-b border-white/10">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-600 text-white shrink-0">
            <Dumbbell className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap">
            PowerHouse GYM
          </span>
        </div>

        <nav
          aria-label="Primary navigation"
          className="flex-1 px-3 py-5 space-y-1 overflow-y-auto"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = screen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setScreen(item.id)}
                className={`w-full min-h-[44px] flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-red-600 text-white'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                {item.id === 'tracker' && activeWorkout && (
                  <span className="font-mono text-xs opacity-90 tabular-nums">
                    {activeWorkout.exercises.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4 space-y-3">
          <button
            type="button"
            onClick={() => setScreen('profile')}
            className="w-full flex items-center gap-3 rounded-xl p-2 text-left hover:bg-white/5 transition-colors"
          >
            <div className="h-9 w-9 rounded-xl bg-zinc-800 overflow-hidden flex items-center justify-center shrink-0">
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.fullName}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-4 w-4 text-zinc-400" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white truncate">
                {user?.fullName}
              </p>
              <p className="text-xs text-zinc-400 truncate">
                {isOfflineDemo ? 'Offline Demo' : user?.email}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => (isOfflineDemo ? exitOfflineDemo() : logout())}
            className="w-full min-h-[40px] flex items-center justify-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs font-medium text-zinc-300 hover:bg-white/5 hover:text-white transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            {isOfflineDemo ? 'Exit Offline Demo' : 'Sign Out'}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Bar (Desktop + Mobile) */}
        <header className="sticky top-0 z-30 h-14 lg:h-16 border-b border-white/10 bg-[#0A0A0C]/90 backdrop-blur-md px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex lg:hidden h-8 w-8 items-center justify-center rounded-lg bg-red-600 text-white shrink-0">
              <Dumbbell className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="font-display text-base lg:text-lg font-bold text-white truncate">
              <span className="lg:hidden">PowerHouse GYM</span>
              <span className="hidden lg:inline">{activeNavTitle}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleQuickWorkout}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-500 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              {activeWorkout ? 'Active Session' : 'Start Workout'}
            </button>

            <button
              type="button"
              onClick={() => setScreen('settings')}
              aria-label="Open settings"
              className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-zinc-300 hover:bg-white/5"
            >
              <Settings className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Scrollable Page Viewport */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10 max-w-7xl w-full mx-auto space-y-5">
          {isOfflineDemo && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-950/30 px-4 py-3 text-xs text-amber-200">
              <span>
                Offline Demo Mode active — sample workouts are stored locally in
                your browser and do not sync to the SQLite server.
              </span>
              <button
                type="button"
                onClick={exitOfflineDemo}
                className="font-semibold text-white underline underline-offset-2 shrink-0 text-left sm:text-right"
              >
                Sign In / Register
              </button>
            </div>
          )}

          {savedNotice && (
            <div
              role="status"
              className="rounded-xl border border-emerald-500/30 bg-emerald-950/35 px-4 py-3 text-sm text-emerald-200"
            >
              {savedNotice}
            </div>
          )}

          {dataError && (
            <div
              role="alert"
              className="flex items-center justify-between gap-4 rounded-xl border border-red-500/30 bg-red-950/40 px-4 py-3 text-sm text-red-200"
            >
              <span>{dataError}</span>
              <button
                type="button"
                onClick={() => refreshWorkouts()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10 shrink-0"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Retry
              </button>
            </div>
          )}

          {isLoadingData ? (
            <div className="space-y-4" aria-busy="true" aria-label="Loading">
              <div className="h-44 rounded-2xl bg-zinc-900/70 animate-pulse" />
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="h-28 rounded-2xl bg-zinc-900/70 animate-pulse" />
                <div className="h-28 rounded-2xl bg-zinc-900/70 animate-pulse" />
                <div className="h-28 rounded-2xl bg-zinc-900/70 animate-pulse" />
                <div className="h-28 rounded-2xl bg-zinc-900/70 animate-pulse" />
              </div>
            </div>
          ) : (
            <>
              {screen === 'dashboard' && (
                <DashboardView
                  onNavigate={setScreen}
                  onSelectMuscleGroup={handleSelectMuscleGroup}
                />
              )}

              {screen === 'exercises' && (
                <ExerciseLibraryView
                  selectedGroup={selectedMuscleGroup}
                  onChangeGroup={setSelectedMuscleGroup}
                  onGoToTracker={() => setScreen('tracker')}
                />
              )}

              {screen === 'tracker' && (
                <WorkoutTrackerView onSaved={handleWorkoutSaved} />
              )}

              {screen === 'history' && (
                <WorkoutHistoryView
                  onEditWorkout={(workout) => {
                    loadWorkoutForEditing(workout);
                    setScreen('tracker');
                  }}
                  onStartNewWorkout={handleQuickWorkout}
                />
              )}

              {screen === 'profile' && <ProfileView />}

              {screen === 'settings' && <SettingsView />}
            </>
          )}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar (5 primary thumb destinations) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 border-t border-white/10 bg-[#0E1015]/95 backdrop-blur-md grid grid-cols-5 items-center"
      >
        {NAV_ITEMS.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = screen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setScreen(item.id)}
              className={`flex flex-col items-center justify-center h-full min-h-[44px] transition-colors ${
                active ? 'text-red-500' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="mt-1 text-[10px] font-medium tracking-tight">
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

function PowerHouseRouter() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0A0A0C] flex flex-col items-center justify-center gap-4 p-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-600 text-white">
          <Dumbbell className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="font-display text-lg font-semibold text-white">
          PowerHouse GYM
        </p>
        <p className="text-xs text-zinc-400">Restoring training session...</p>
      </div>
    );
  }

  if (!user) {
    return <AuthViews />;
  }

  return (
    <GymDataProvider>
      <AuthenticatedShell />
    </GymDataProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <PowerHouseRouter />
    </AuthProvider>
  );
}
