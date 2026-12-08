import { useState } from 'react';
import { Dumbbell } from 'lucide-react';
import type { MuscleGroup } from '../types/gym';

interface ExerciseMediaProps {
  imageUrl: string;
  name: string;
  muscleGroup: MuscleGroup;
  className?: string;
}

function AbsVectorIllustration({ variant }: { variant: string }) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#15171C] via-[#0F1014] to-[#1A0D10] flex items-center justify-center">
      <svg
        viewBox="0 0 320 240"
        className="h-full w-full max-w-[320px]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="absAccent" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#DC2626" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#7F1D1D" stopOpacity="0.4" />
          </linearGradient>
        </defs>
        <rect x="24" y="24" width="272" height="192" rx="16" fill="#12141A" stroke="rgba(255,255,255,0.08)" />
        {variant === 'svg:abs-hanging' && (
          <g>
            <line x1="64" y1="48" x2="256" y2="48" stroke="#52525B" strokeWidth="6" strokeLinecap="round" />
            <circle cx="160" cy="76" r="12" fill="#E4E4E7" />
            <path d="M132 50 L146 92 L174 92 L188 50" fill="none" stroke="#A1A1AA" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M150 92 L150 132 L212 122" fill="none" stroke="url(#absAccent)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M164 106 L176 106 M162 118 L178 118" stroke="#F87171" strokeWidth="3" strokeLinecap="round" />
            <path d="M180 156 Q205 148 214 132" fill="none" stroke="#DC2626" strokeWidth="2.5" strokeDasharray="4 4" />
          </g>
        )}
        {variant === 'svg:abs-crunch' && (
          <g>
            <line x1="230" y1="36" x2="230" y2="96" stroke="#52525B" strokeWidth="4" />
            <path d="M230 96 L186 112" stroke="#DC2626" strokeWidth="3" strokeDasharray="4 3" />
            <circle cx="176" cy="116" r="11" fill="#E4E4E7" />
            <path d="M120 186 L154 186 L166 132 L188 122" fill="none" stroke="url(#absAccent)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="88" y1="192" x2="232" y2="192" stroke="#3F3F46" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}
        {variant === 'svg:abs-plank' && (
          <g>
            <line x1="56" y1="176" x2="264" y2="176" stroke="#3F3F46" strokeWidth="4" strokeLinecap="round" />
            <circle cx="222" cy="128" r="11" fill="#E4E4E7" />
            <path d="M78 170 L132 138 L208 134 L218 168 L236 168" fill="none" stroke="url(#absAccent)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="138" y1="120" x2="196" y2="120" stroke="#F87171" strokeWidth="2.5" strokeDasharray="5 4" />
          </g>
        )}
      </svg>
    </div>
  );
}

export function ExerciseMedia({
  imageUrl,
  name,
  muscleGroup,
  className = '',
}: ExerciseMediaProps) {
  const [failed, setFailed] = useState(false);

  if (imageUrl.startsWith('svg:')) {
    return (
      <div className={className}>
        <AbsVectorIllustration variant={imageUrl} />
      </div>
    );
  }

  if (failed || !imageUrl) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-zinc-900 via-zinc-950 to-red-950/30 p-4 text-center ${className}`}
      >
        <Dumbbell className="h-8 w-8 text-red-500 mb-2" aria-hidden="true" />
        <span className="text-xs font-medium text-zinc-300">{muscleGroup}</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-zinc-950 ${className}`}>
      <img
        src={imageUrl}
        alt={`${name} — ${muscleGroup} exercise`}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
        aria-hidden="true"
      />
    </div>
  );
}
