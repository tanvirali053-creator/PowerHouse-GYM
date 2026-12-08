import { useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import {
  AlertCircle,
  ArrowLeft,
  Dumbbell,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { useAuth } from '../contexts/AuthContext';

type AuthMode = 'welcome' | 'login' | 'register';

interface LoginFormValues {
  email: string;
  password: string;
}

interface RegisterFormValues {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

const loginSchema = yup.object({
  email: yup
    .string()
    .trim()
    .email('Enter a valid email address')
    .required('Email is required'),
  password: yup
    .string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
});

const registerSchema = yup.object({
  fullName: yup
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(80, 'Full name is too long')
    .required('Full name is required'),
  email: yup
    .string()
    .trim()
    .email('Enter a valid email address')
    .required('Email is required'),
  password: yup
    .string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'Passwords do not match')
    .required('Please confirm your password'),
});

export function AuthViews() {
  const { login, register: registerUser, enterOfflineDemo } = useAuth();
  const [mode, setMode] = useState<AuthMode>('welcome');
  const [serverError, setServerError] = useState<string | null>(null);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);

  const loginForm = useForm<LoginFormValues>({
    resolver: yupResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const registerForm = useForm<RegisterFormValues>({
    resolver: yupResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const switchMode = (next: AuthMode) => {
    setServerError(null);
    setMode(next);
  };

  const handleLoginSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      await login(values.email, values.password);
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : 'Unable to sign in.'
      );
    }
  };

  const handleRegisterSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      await registerUser(values.fullName, values.email, values.password);
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : 'Unable to register account.'
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-zinc-100 flex flex-col lg:grid lg:grid-cols-12">
      {/* Left Hero Column */}
      <div className="relative lg:col-span-7 min-h-[280px] lg:min-h-screen overflow-hidden border-b lg:border-b-0 lg:border-r border-white/10">
        <img
          src="/src/assets/images/hero_powerhouse_gym_1796755443240.jpg"
          alt="PowerHouse GYM training floor with squat racks and Olympic barbells"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C] via-[#0A0A0C]/65 to-[#0A0A0C]/35 lg:bg-gradient-to-r lg:from-[#0A0A0C]/45 lg:via-[#0A0A0C]/60 lg:to-[#0A0A0C]"
          aria-hidden="true"
        />

        <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-10 lg:p-14">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-white">
              <Dumbbell className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="font-display text-xl font-bold tracking-tight text-white">
              PowerHouse GYM
            </span>
          </div>

          <div className="mt-12 lg:mt-0 max-w-xl">
            <p className="text-sm font-medium text-red-400 mb-3">
              Strength Training · Workout Log · Exercise Library
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight [text-wrap:balance]">
              Track every set, progressive overload, and training session.
            </h1>
            <p className="mt-4 text-base text-zinc-300 leading-relaxed max-w-lg">
              Built for focused lifters across Web and Android. Browse structured
              muscle-group guides, log sets and weights in real time, and review
              your weekly training volume.
            </p>

            <div className="mt-8 hidden sm:grid grid-cols-3 gap-6 border-t border-white/10 pt-6">
              <div>
                <p className="font-mono text-2xl font-semibold text-white tabular-nums">
                  18
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  Guided exercises across 6 muscle groups
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-white tabular-nums">
                  SQLite
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  Persistent session and workout storage
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-white tabular-nums">
                  Web + Go
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  Shared architecture for browser &amp; Android
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Interactive Auth Panel */}
      <div className="lg:col-span-5 flex items-center justify-center p-6 sm:p-10 lg:p-14 bg-[#0E0F13]">
        <div className="w-full max-w-md">
          {mode === 'welcome' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  Welcome to PowerHouse GYM
                </h2>
                <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                  Create an account to save your workouts to the server database,
                  or preview the interface immediately in local offline demo mode.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className="w-full min-h-[48px] rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-500 active:scale-[0.99] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
                >
                  Create Athlete Account
                </button>

                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="w-full min-h-[48px] rounded-xl border border-white/15 bg-[#16181E] px-5 py-3 text-sm font-semibold text-white hover:bg-zinc-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400"
                >
                  Sign In to Existing Account
                </button>
              </div>

              <div className="border-t border-white/10 pt-5">
                <button
                  type="button"
                  onClick={enterOfflineDemo}
                  className="w-full min-h-[44px] rounded-xl border border-zinc-800 bg-transparent px-4 py-2.5 text-sm font-medium text-zinc-300 hover:border-zinc-700 hover:text-white transition-colors"
                >
                  Continue in Offline Demo Mode (Local Sample Data)
                </button>
                <p className="mt-2 text-xs text-zinc-500 leading-relaxed">
                  Offline demo mode stores sample workouts locally in your
                  browser and does not sync to the server database.
                </p>
              </div>
            </div>
          )}

          {mode === 'login' && (
            <div>
              <button
                type="button"
                onClick={() => switchMode('welcome')}
                className="mb-6 inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-zinc-400 hover:text-white transition-colors"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </button>

              <h2 className="font-display text-2xl font-bold text-white">
                Sign In
              </h2>
              <p className="mt-1.5 text-sm text-zinc-400">
                Access your synced workout history and training profile.
              </p>

              {serverError && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-950/40 p-3.5 text-sm text-red-200"
                >
                  <AlertCircle
                    className="h-4 w-4 shrink-0 text-red-400 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{serverError}</span>
                </div>
              )}

              <form
                onSubmit={loginForm.handleSubmit(handleLoginSubmit)}
                className="mt-6 space-y-4"
                noValidate
              >
                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-sm font-medium text-zinc-300 mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    placeholder="athlete@example.com"
                    {...loginForm.register('email')}
                    className="w-full min-h-[46px] rounded-xl border border-white/12 bg-[#16181E] px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
                  />
                  {loginForm.formState.errors.email && (
                    <p className="mt-1.5 text-xs text-red-400">
                      {loginForm.formState.errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-sm font-medium text-zinc-300 mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showLoginPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      {...loginForm.register('password')}
                      className="w-full min-h-[46px] rounded-xl border border-white/12 bg-[#16181E] pl-4 pr-12 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                      aria-label={
                        showLoginPassword ? 'Hide password' : 'Show password'
                      }
                      className="absolute right-1 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center text-zinc-400 hover:text-white"
                    >
                      {showLoginPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {loginForm.formState.errors.password && (
                    <p className="mt-1.5 text-xs text-red-400">
                      {loginForm.formState.errors.password.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loginForm.formState.isSubmitting}
                  className="mt-2 w-full min-h-[48px] rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
                >
                  {loginForm.formState.isSubmitting && (
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                  )}
                  Sign In
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-zinc-400">
                New to PowerHouse GYM?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className="font-semibold text-red-400 hover:text-red-300"
                >
                  Create an account
                </button>
              </p>
            </div>
          )}

          {mode === 'register' && (
            <div>
              <button
                type="button"
                onClick={() => switchMode('welcome')}
                className="mb-6 inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-zinc-400 hover:text-white transition-colors"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </button>

              <h2 className="font-display text-2xl font-bold text-white">
                Create Account
              </h2>
              <p className="mt-1.5 text-sm text-zinc-400">
                Register to store workouts and profile settings in SQLite.
              </p>

              {serverError && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-950/40 p-3.5 text-sm text-red-200"
                >
                  <AlertCircle
                    className="h-4 w-4 shrink-0 text-red-400 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{serverError}</span>
                </div>
              )}

              <form
                onSubmit={registerForm.handleSubmit(handleRegisterSubmit)}
                className="mt-6 space-y-4"
                noValidate
              >
                <div>
                  <label
                    htmlFor="reg-name"
                    className="block text-sm font-medium text-zinc-300 mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Alex Mercer"
                    {...registerForm.register('fullName')}
                    className="w-full min-h-[46px] rounded-xl border border-white/12 bg-[#16181E] px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
                  />
                  {registerForm.formState.errors.fullName && (
                    <p className="mt-1.5 text-xs text-red-400">
                      {registerForm.formState.errors.fullName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-email"
                    className="block text-sm font-medium text-zinc-300 mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    placeholder="alex@example.com"
                    {...registerForm.register('email')}
                    className="w-full min-h-[46px] rounded-xl border border-white/12 bg-[#16181E] px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
                  />
                  {registerForm.formState.errors.email && (
                    <p className="mt-1.5 text-xs text-red-400">
                      {registerForm.formState.errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-password"
                    className="block text-sm font-medium text-zinc-300 mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="reg-password"
                      type={showRegisterPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Minimum 6 characters"
                      {...registerForm.register('password')}
                      className="w-full min-h-[46px] rounded-xl border border-white/12 bg-[#16181E] pl-4 pr-12 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegisterPassword((prev) => !prev)}
                      aria-label={
                        showRegisterPassword ? 'Hide password' : 'Show password'
                      }
                      className="absolute right-1 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center text-zinc-400 hover:text-white"
                    >
                      {showRegisterPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {registerForm.formState.errors.password && (
                    <p className="mt-1.5 text-xs text-red-400">
                      {registerForm.formState.errors.password.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-confirm"
                    className="block text-sm font-medium text-zinc-300 mb-1.5"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="reg-confirm"
                    type={showRegisterPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Repeat password"
                    {...registerForm.register('confirmPassword')}
                    className="w-full min-h-[46px] rounded-xl border border-white/12 bg-[#16181E] px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
                  />
                  {registerForm.formState.errors.confirmPassword && (
                    <p className="mt-1.5 text-xs text-red-400">
                      {registerForm.formState.errors.confirmPassword.message}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 text-xs text-zinc-400 pt-1">
                  <ShieldCheck
                    className="h-4 w-4 text-zinc-400 shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    Passwords are hashed with bcrypt before database storage.
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={registerForm.formState.isSubmitting}
                  className="w-full min-h-[48px] rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
                >
                  {registerForm.formState.isSubmitting && (
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                  )}
                  Create Account
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-zinc-400">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-semibold text-red-400 hover:text-red-300"
                >
                  Sign in
                </button>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
