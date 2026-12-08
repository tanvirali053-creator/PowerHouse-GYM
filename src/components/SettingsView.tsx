import { useState } from 'react';
import {
  CheckCircle2,
  LogOut,
  Smartphone,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import type { WeightUnit } from '../types/gym';

export function SettingsView() {
  const { user, isOfflineDemo, updateProfile, logout, exitOfflineDemo } =
    useAuth();
  const [unitSaving, setUnitSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const unit = user?.unitPreference ?? 'kg';

  const handleUnitChange = async (nextUnit: WeightUnit) => {
    if (nextUnit === unit) return;
    setUnitSaving(true);
    setFeedback(null);
    try {
      await updateProfile({ unitPreference: nextUnit });
      setFeedback(`Weight display updated to ${nextUnit.toUpperCase()}.`);
    } finally {
      setUnitSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Training preferences, account mode, and cross-platform Expo setup.
        </p>
      </div>

      {feedback && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-950/35 px-4 py-3 text-sm text-emerald-200"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Training Preferences */}
      <section className="rounded-2xl border border-white/10 bg-[#12141A] p-6 space-y-5">
        <div>
          <h2 className="font-display text-lg font-bold text-white">
            Weight Unit Preference
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            Choose how weights and training volume are displayed across the app.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-white/10 bg-[#0E1015] p-1">
          {(['kg', 'lbs'] as const).map((option) => (
            <button
              key={option}
              type="button"
              disabled={unitSaving}
              onClick={() => handleUnitChange(option)}
              className={`min-h-[40px] rounded-lg px-5 py-2 text-sm font-semibold transition-colors ${
                unit === option
                  ? 'bg-red-600 text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {option === 'kg' ? 'Kilograms (kg)' : 'Pounds (lbs)'}
            </button>
          ))}
        </div>
      </section>

      {/* Account Session & Mode */}
      <section className="rounded-2xl border border-white/10 bg-[#12141A] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-white">
            Account &amp; Data Sync
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            {isOfflineDemo
              ? 'Currently running in Offline Demo Mode (local browser storage only).'
              : `Signed in as ${user?.email} · Synced with PowerHouse SQLite API`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isOfflineDemo ? (
            <button
              type="button"
              onClick={exitOfflineDemo}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-500 transition-colors"
            >
              Switch to Server Account
            </button>
          ) : (
            <button
              type="button"
              onClick={() => logout()}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-950/35 px-5 py-2.5 text-sm font-semibold text-red-200 hover:bg-red-900/50 transition-colors"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign Out
            </button>
          )}
        </div>
      </section>

      {/* Cross-Platform Expo & Backend Reference */}
      <section className="rounded-2xl border border-white/10 bg-[#12141A] p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Smartphone className="h-5 w-5 text-red-500" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-white">
            Cross-Platform Expo Mobile &amp; Backend Guide
          </h2>
        </div>

        <p className="text-sm text-zinc-400 leading-relaxed">
          The standalone universal Expo (Android Expo Go + Expo Web) and
          Express/SQLite project files are organized in the{' '}
          <code className="font-mono text-zinc-200">PowerHouse-GYM/</code>{' '}
          directory alongside this live web app.
        </p>

        <div className="grid sm:grid-cols-2 gap-4 pt-2">
          <div className="rounded-xl border border-white/8 bg-[#0E1015] p-4 space-y-2">
            <p className="text-xs font-semibold text-red-400">
              01. Standalone Backend (Port 5000)
            </p>
            <pre className="font-mono text-xs text-zinc-300 overflow-x-auto leading-relaxed">
{`cd PowerHouse-GYM/backend
npm install
npm run dev`}
            </pre>
          </div>

          <div className="rounded-xl border border-white/8 bg-[#0E1015] p-4 space-y-2">
            <p className="text-xs font-semibold text-red-400">
              02. Expo Web &amp; Android Expo Go
            </p>
            <pre className="font-mono text-xs text-zinc-300 overflow-x-auto leading-relaxed">
{`cd PowerHouse-GYM/mobile
npm install
npx expo start --web
npx expo start`}
            </pre>
          </div>
        </div>

        <div className="rounded-xl border border-white/8 bg-[#0E1015] p-4 text-xs text-zinc-400 space-y-1.5 leading-relaxed">
          <p className="font-semibold text-zinc-200">
            API Base URL Configuration (EXPO_PUBLIC_API_URL)
          </p>
          <p>
            Web Browser: <code className="font-mono text-zinc-200">http://localhost:5000/api</code>
          </p>
          <p>
            Android Emulator: <code className="font-mono text-zinc-200">http://10.0.2.2:5000/api</code>
          </p>
          <p>
            Physical Android (Expo Go LAN):{' '}
            <code className="font-mono text-zinc-200">http://YOUR_COMPUTER_LAN_IP:5000/api</code>
          </p>
        </div>
      </section>

      {/* App Information */}
      <section className="rounded-2xl border border-white/10 bg-[#12141A] p-6">
        <h2 className="font-display text-base font-bold text-white">
          About PowerHouse GYM
        </h2>
        <p className="mt-1 text-xs text-zinc-400">
          PowerHouse GYM · Release 1.0 · Built with React, TypeScript, Express,
          SQLite, React Hook Form, Yup, and Axios.
        </p>
      </section>
    </div>
  );
}
