import { useRef, useState, type ChangeEvent } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Trash2,
  User,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { useAuth } from '../contexts/AuthContext';

interface ProfileDetailsValues {
  fullName: string;
  weeklyGoal: number;
}

interface PasswordValues {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

const profileSchema = yup.object({
  fullName: yup
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(80, 'Full name is too long')
    .required('Full name is required'),
  weeklyGoal: yup
    .number()
    .typeError('Enter a number between 1 and 7')
    .integer('Must be a whole number')
    .min(1, 'Minimum 1 workout per week')
    .max(7, 'Maximum 7 workouts per week')
    .required('Weekly goal is required'),
});

const passwordSchema = yup.object({
  currentPassword: yup.string().required('Current password is required'),
  newPassword: yup
    .string()
    .min(6, 'New password must be at least 6 characters')
    .required('New password is required'),
  confirmNewPassword: yup
    .string()
    .oneOf([yup.ref('newPassword')], 'Passwords do not match')
    .required('Confirm your new password'),
});

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Image processing unavailable.'));
          return;
        }
        const minDim = Math.min(img.width, img.height);
        const sx = (img.width - minDim) / 2;
        const sy = (img.height - minDim) / 2;
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.onerror = () => reject(new Error('Unable to decode selected image.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

export function ProfileView() {
  const { user, isOfflineDemo, updateProfile } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [avatarDraft, setAvatarDraft] = useState<string>(user?.avatarUrl || '');
  const [statusMsg, setStatusMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [showPasswords, setShowPasswords] = useState(false);

  const detailsForm = useForm<ProfileDetailsValues>({
    resolver: yupResolver(profileSchema),
    defaultValues: {
      fullName: user?.fullName || '',
      weeklyGoal: user?.weeklyGoal || 4,
    },
  });

  const passwordForm = useForm<PasswordValues>({
    resolver: yupResolver(passwordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: '',
    },
  });

  const handleImagePick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatusMsg(null);
    if (!/^image\/(png|jpeg|jpg|webp)$/i.test(file.type)) {
      setStatusMsg({
        type: 'error',
        text: 'Please choose a PNG, JPG, or WebP image.',
      });
      return;
    }
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setAvatarDraft(dataUrl);
      await updateProfile({ avatarUrl: dataUrl });
      setStatusMsg({ type: 'success', text: 'Profile picture updated.' });
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Unable to update profile picture.',
      });
    } finally {
      e.target.value = '';
    }
  };

  const handleRemoveAvatar = async () => {
    setStatusMsg(null);
    try {
      setAvatarDraft('');
      await updateProfile({ avatarUrl: '' });
      setStatusMsg({ type: 'success', text: 'Profile picture removed.' });
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Unable to remove profile picture.',
      });
    }
  };

  const handleDetailsSubmit = async (values: ProfileDetailsValues) => {
    setStatusMsg(null);
    try {
      await updateProfile({
        fullName: values.fullName,
        weeklyGoal: values.weeklyGoal,
      });
      setStatusMsg({ type: 'success', text: 'Profile details saved.' });
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text:
          err instanceof Error ? err.message : 'Unable to save profile details.',
      });
    }
  };

  const handlePasswordSubmit = async (values: PasswordValues) => {
    setStatusMsg(null);
    try {
      await updateProfile({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      passwordForm.reset();
      setStatusMsg({ type: 'success', text: 'Password updated successfully.' });
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text:
          err instanceof Error ? err.message : 'Unable to update password.',
      });
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          Athlete Profile
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Manage your account details, profile picture, and security credentials.
        </p>
      </div>

      {statusMsg && (
        <div
          role="status"
          className={`flex items-start gap-2.5 rounded-xl border p-4 text-sm ${
            statusMsg.type === 'success'
              ? 'border-emerald-500/30 bg-emerald-950/35 text-emerald-200'
              : 'border-red-500/30 bg-red-950/40 text-red-200'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5"
              aria-hidden="true"
            />
          ) : (
            <AlertCircle
              className="h-4 w-4 shrink-0 text-red-400 mt-0.5"
              aria-hidden="true"
            />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Avatar & Identity Card */}
      <section className="rounded-2xl border border-white/10 bg-[#12141A] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="h-20 w-20 rounded-2xl border border-white/12 bg-[#1A1D24] overflow-hidden flex items-center justify-center shrink-0">
            {avatarDraft ? (
              <img
                src={avatarDraft}
                alt={user?.fullName || 'Athlete avatar'}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <User className="h-8 w-8 text-zinc-500" aria-hidden="true" />
            )}
          </div>

          <div>
            <h2 className="font-display text-xl font-bold text-white">
              {user?.fullName}
            </h2>
            <p className="text-sm text-zinc-400">{user?.email}</p>
            <p className="mt-1 text-xs text-zinc-500">
              {isOfflineDemo
                ? 'Offline Demo Mode · Local preview storage'
                : `Member since ${new Date(
                    user?.createdAt || Date.now()
                  ).toLocaleDateString()}`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleImagePick}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-500 transition-colors"
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            Choose Photo
          </button>

          {avatarDraft && (
            <button
              type="button"
              onClick={handleRemoveAvatar}
              aria-label="Remove profile picture"
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-white/12 px-3.5 py-2.5 text-sm font-medium text-zinc-300 hover:bg-zinc-800 transition-colors"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Remove
            </button>
          )}
        </div>
      </section>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Profile Details Form */}
        <section className="rounded-2xl border border-white/10 bg-[#12141A] p-6">
          <h2 className="font-display text-lg font-bold text-white">
            Personal Details
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            Update your display name and weekly training target.
          </p>

          <form
            onSubmit={detailsForm.handleSubmit(handleDetailsSubmit)}
            className="mt-5 space-y-4"
            noValidate
          >
            <div>
              <label
                htmlFor="profile-fullname"
                className="block text-sm font-medium text-zinc-300 mb-1.5"
              >
                Full Name
              </label>
              <input
                id="profile-fullname"
                type="text"
                {...detailsForm.register('fullName')}
                className="w-full min-h-[44px] rounded-xl border border-white/12 bg-[#171A22] px-4 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
              />
              {detailsForm.formState.errors.fullName && (
                <p className="mt-1.5 text-xs text-red-400">
                  {detailsForm.formState.errors.fullName.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="profile-goal"
                className="block text-sm font-medium text-zinc-300 mb-1.5"
              >
                Weekly Workout Goal (1–7 sessions)
              </label>
              <input
                id="profile-goal"
                type="number"
                min={1}
                max={7}
                {...detailsForm.register('weeklyGoal', { valueAsNumber: true })}
                className="w-full min-h-[44px] rounded-xl border border-white/12 bg-[#171A22] px-4 py-2 font-mono text-sm text-white tabular-nums focus:border-red-500 focus:outline-none"
              />
              {detailsForm.formState.errors.weeklyGoal && (
                <p className="mt-1.5 text-xs text-red-400">
                  {detailsForm.formState.errors.weeklyGoal.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={detailsForm.formState.isSubmitting}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-60 transition-colors"
            >
              {detailsForm.formState.isSubmitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              Save Profile Changes
            </button>
          </form>
        </section>

        {/* Password Change Form */}
        <section className="rounded-2xl border border-white/10 bg-[#12141A] p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Change Password
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                Requires your current account password.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswords((p) => !p)}
              aria-label={showPasswords ? 'Hide passwords' : 'Show passwords'}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-zinc-400 hover:bg-white/5 hover:text-white"
            >
              {showPasswords ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {isOfflineDemo ? (
            <p className="mt-5 rounded-xl border border-white/10 bg-[#171A22] p-4 text-sm text-zinc-400">
              Password management is unavailable in Offline Demo Mode. Register
              or sign in with a server account to manage credentials.
            </p>
          ) : (
            <form
              onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)}
              className="mt-5 space-y-4"
              noValidate
            >
              <div>
                <label
                  htmlFor="current-pw"
                  className="block text-sm font-medium text-zinc-300 mb-1.5"
                >
                  Current Password
                </label>
                <input
                  id="current-pw"
                  type={showPasswords ? 'text' : 'password'}
                  {...passwordForm.register('currentPassword')}
                  className="w-full min-h-[44px] rounded-xl border border-white/12 bg-[#171A22] px-4 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
                />
                {passwordForm.formState.errors.currentPassword && (
                  <p className="mt-1.5 text-xs text-red-400">
                    {passwordForm.formState.errors.currentPassword.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="new-pw"
                  className="block text-sm font-medium text-zinc-300 mb-1.5"
                >
                  New Password
                </label>
                <input
                  id="new-pw"
                  type={showPasswords ? 'text' : 'password'}
                  {...passwordForm.register('newPassword')}
                  className="w-full min-h-[44px] rounded-xl border border-white/12 bg-[#171A22] px-4 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
                />
                {passwordForm.formState.errors.newPassword && (
                  <p className="mt-1.5 text-xs text-red-400">
                    {passwordForm.formState.errors.newPassword.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="confirm-new-pw"
                  className="block text-sm font-medium text-zinc-300 mb-1.5"
                >
                  Confirm New Password
                </label>
                <input
                  id="confirm-new-pw"
                  type={showPasswords ? 'text' : 'password'}
                  {...passwordForm.register('confirmNewPassword')}
                  className="w-full min-h-[44px] rounded-xl border border-white/12 bg-[#171A22] px-4 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
                />
                {passwordForm.formState.errors.confirmNewPassword && (
                  <p className="mt-1.5 text-xs text-red-400">
                    {passwordForm.formState.errors.confirmNewPassword.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={passwordForm.formState.isSubmitting}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#171A22] px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-60 transition-colors"
              >
                {passwordForm.formState.isSubmitting && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                Update Password
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
