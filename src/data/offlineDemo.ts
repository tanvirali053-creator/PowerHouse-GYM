import type { Exercise, UserProfile, WorkoutSession } from '../types/gym';

export const OFFLINE_DEMO_USER_KEY = 'powerhouse_offline_demo_user';
export const OFFLINE_DEMO_WORKOUTS_KEY = 'powerhouse_offline_demo_workouts';

export const DEMO_EXERCISES: Exercise[] = [
  {
    id: 'ex-chest-bench-press',
    name: 'Barbell Bench Press',
    muscleGroup: 'Chest',
    targetMuscles: 'Pectoralis Major, Anterior Deltoids, Triceps',
    equipment: 'Barbell & Flat Bench',
    difficulty: 'Intermediate',
    description:
      'Foundational compound horizontal press for upper-body pressing strength and chest thickness.',
    instructions: [
      'Lie flat on the bench with eyes directly beneath the barbell and feet planted firmly on the floor.',
      'Retract and depress your shoulder blades into the bench to create a stable upper-back arch.',
      'Grip the bar slightly wider than shoulder width, unrack with locked arms, and lower with control to mid-chest.',
      'Drive the bar back up in a slight arc toward the rack until elbows reach full lockout.'
    ],
    recommendedSets: 4,
    recommendedReps: '6–10',
    imageUrl: '/src/assets/images/exercise_chest_bench_1796755443036.jpg'
  },
  {
    id: 'ex-chest-incline-db',
    name: 'Incline Dumbbell Press',
    muscleGroup: 'Chest',
    targetMuscles: 'Upper Pectorals, Anterior Deltoids, Triceps',
    equipment: 'Dumbbells & Incline Bench',
    difficulty: 'Intermediate',
    description:
      'Targets the clavicular head of the chest through a deep, joint-friendly range of motion.',
    instructions: [
      'Set an adjustable bench to a 30-degree angle and rest dumbbells on your thighs before kicking them up.',
      'Tuck elbows roughly 45 degrees from your torso and lower the weights until dumbbells align with your upper chest.',
      'Press smoothly upward and slightly inward without clanging the weights together at the top.'
    ],
    recommendedSets: 3,
    recommendedReps: '8–12',
    imageUrl: '/src/assets/images/exercise_chest_bench_1796755443036.jpg'
  },
  {
    id: 'ex-chest-cable-fly',
    name: 'Standing Cable Chest Fly',
    muscleGroup: 'Chest',
    targetMuscles: 'Sternal Pectorals, Inner Chest Fibers',
    equipment: 'Dual Cable Pulley',
    difficulty: 'Beginner',
    description:
      'Constant-tension isolation movement designed to maximize pectoral contraction and stretch.',
    instructions: [
      'Set both pulleys to chest height, grab the handles, and step forward into a staggered athletic stance.',
      'Maintain a slight soft bend in the elbows and open your arms wide until you feel a controlled chest stretch.',
      'Sweep your hands together in front of your sternum, pause for one second, and return under control.'
    ],
    recommendedSets: 3,
    recommendedReps: '12–15',
    imageUrl: '/src/assets/images/exercise_chest_bench_1796755443036.jpg'
  },
  {
    id: 'ex-back-barbell-row',
    name: 'Bent-Over Barbell Row',
    muscleGroup: 'Back',
    targetMuscles: 'Latissimus Dorsi, Rhomboids, Mid-Traps, Rear Delts',
    equipment: 'Olympic Barbell',
    difficulty: 'Intermediate',
    description:
      'Heavy horizontal pull that builds mid-back density, postural strength, and pulling power.',
    instructions: [
      'Stand with feet hip-width apart, hinge at the hips until your torso is roughly 45 degrees to the floor.',
      'Grip the barbell just outside shoulder width with a flat neutral spine and braced core.',
      'Pull the barbell toward your lower ribcage by driving elbows behind your torso.',
      'Lower the bar under full control until arms extend without losing lumbar tension.'
    ],
    recommendedSets: 4,
    recommendedReps: '8–10',
    imageUrl: '/src/assets/images/exercise_back_deadlift_1796755441851.jpg'
  },
  {
    id: 'ex-back-deadlift',
    name: 'Conventional Deadlift',
    muscleGroup: 'Back',
    targetMuscles: 'Erector Spinae, Glutes, Hamstrings, Lats, Traps',
    equipment: 'Olympic Barbell & Plates',
    difficulty: 'Advanced',
    description:
      'Full-body posterior chain strength builder training maximal hip hinge and spinal bracing.',
    instructions: [
      'Stand with mid-foot under the barbell, shins vertical, and grip the bar just outside your knees.',
      'Take a deep diaphragmatic breath, brace your abs, and pull slack out of the bar by engaging your lats.',
      'Push the floor away with your legs while keeping the barbell close to your shins and thighs.',
      'Lock hips and knees simultaneously at the top without hyperextending your lower back.'
    ],
    recommendedSets: 3,
    recommendedReps: '5',
    imageUrl: '/src/assets/images/exercise_back_deadlift_1796755441851.jpg'
  },
  {
    id: 'ex-back-lat-pulldown',
    name: 'Wide-Grip Lat Pulldown',
    muscleGroup: 'Back',
    targetMuscles: 'Latissimus Dorsi, Teres Major, Biceps',
    equipment: 'Lat Pulldown Machine',
    difficulty: 'Beginner',
    description:
      'Controlled vertical pulling movement ideal for building upper-back width and scapular control.',
    instructions: [
      'Secure your thighs under the pad and grip the bar wider than shoulder width with palms facing forward.',
      'Lean back slightly and initiate the pull by depressing your shoulder blades downward.',
      'Drive your elbows toward your sides until the bar reaches upper-chest height, then ascend slowly.'
    ],
    recommendedSets: 3,
    recommendedReps: '10–12',
    imageUrl: '/src/assets/images/exercise_back_deadlift_1796755441851.jpg'
  },
  {
    id: 'ex-shoulders-ohp',
    name: 'Standing Dumbbell Overhead Press',
    muscleGroup: 'Shoulders',
    targetMuscles: 'Anterior & Lateral Deltoids, Triceps, Upper Core',
    equipment: 'Dumbbells',
    difficulty: 'Intermediate',
    description:
      'Strict vertical press developing balanced shoulder strength and overhead core stability.',
    instructions: [
      'Hold dumbbells at shoulder height with palms facing forward or slightly angled inward.',
      'Squeeze glutes and brace ribs down so your lower back stays neutral throughout the press.',
      'Press both weights overhead until biceps align near your ears, then lower smoothly to the start.'
    ],
    recommendedSets: 4,
    recommendedReps: '8–10',
    imageUrl: '/src/assets/images/exercise_shoulders_press_1796755443859.jpg'
  },
  {
    id: 'ex-shoulders-lateral-raise',
    name: 'Dumbbell Lateral Raise',
    muscleGroup: 'Shoulders',
    targetMuscles: 'Lateral Deltoids',
    equipment: 'Dumbbells',
    difficulty: 'Beginner',
    description:
      'Targeted isolation movement for medial deltoid width and capped shoulder symmetry.',
    instructions: [
      'Stand upright holding light-to-moderate dumbbells at your sides with a slight torso lean forward.',
      'Raise your arms out to the sides leading with your elbows until upper arms are parallel to the floor.',
      'Pause briefly at shoulder height and lower slowly over a 2-second eccentric tempo.'
    ],
    recommendedSets: 4,
    recommendedReps: '12–15',
    imageUrl: '/src/assets/images/exercise_shoulders_press_1796755443859.jpg'
  },
  {
    id: 'ex-shoulders-face-pull',
    name: 'Cable Rope Face Pull',
    muscleGroup: 'Shoulders',
    targetMuscles: 'Posterior Deltoids, External Rotators, Mid-Traps',
    equipment: 'Cable Machine & Rope Attachment',
    difficulty: 'Beginner',
    description:
      'Essential rear-deltoid and shoulder-health exercise countering heavy chest pressing.',
    instructions: [
      'Set the pulley to upper-chest height and grasp the rope ends with thumbs pointing backward.',
      'Step back to create tension and pull the center of the rope toward your forehead.',
      'Externally rotate your hands at the finish so knuckles point behind you, then return slowly.'
    ],
    recommendedSets: 3,
    recommendedReps: '15',
    imageUrl: '/src/assets/images/exercise_shoulders_press_1796755443859.jpg'
  },
  {
    id: 'ex-arms-db-curl',
    name: 'Alternating Dumbbell Bicep Curl',
    muscleGroup: 'Arms',
    targetMuscles: 'Biceps Brachii, Brachialis, Forearms',
    equipment: 'Dumbbells',
    difficulty: 'Beginner',
    description:
      'Classic supinating arm movement isolating elbow flexion without shoulder momentum.',
    instructions: [
      'Stand tall with dumbbells at your sides, elbows pinned gently near your ribs.',
      'Curl one dumbbell upward while rotating your wrist so your palm faces the ceiling at peak flexion.',
      'Squeeze the bicep for a beat at the top and lower smoothly before alternating sides.'
    ],
    recommendedSets: 3,
    recommendedReps: '10–12',
    imageUrl: '/src/assets/images/exercise_arms_curl_1796755443537.jpg'
  },
  {
    id: 'ex-arms-tricep-pushdown',
    name: 'Rope Tricep Pushdown',
    muscleGroup: 'Arms',
    targetMuscles: 'Triceps Brachii (Lateral & Medial Heads)',
    equipment: 'Cable Pulley & Rope',
    difficulty: 'Beginner',
    description:
      'High-stability cable isolation emphasizing full tricep lockout and elbow extension.',
    instructions: [
      'Attach a rope to a high pulley, tuck elbows firmly at your sides, and hinge slightly forward.',
      'Extend your forearms downward and pull the rope ends apart at the bottom for a strong contraction.',
      'Return up to roughly 90 degrees of elbow flexion while keeping upper arms stationary.'
    ],
    recommendedSets: 3,
    recommendedReps: '12–15',
    imageUrl: '/src/assets/images/exercise_arms_curl_1796755443537.jpg'
  },
  {
    id: 'ex-arms-hammer-curl',
    name: 'Incline Hammer Curl',
    muscleGroup: 'Arms',
    targetMuscles: 'Brachialis, Brachioradialis, Long Head Biceps',
    equipment: 'Dumbbells & Bench',
    difficulty: 'Intermediate',
    description:
      'Neutral-grip arm builder strengthening forearm thickness and upper-arm peak.',
    instructions: [
      'Sit against a 60-degree incline bench holding dumbbells with palms facing your torso.',
      'Curl both weights simultaneously while maintaining a neutral thumb-up wrist angle.',
      'Lower slowly to a full stretch at the bottom without letting shoulders roll forward.'
    ],
    recommendedSets: 3,
    recommendedReps: '10–12',
    imageUrl: '/src/assets/images/exercise_arms_curl_1796755443537.jpg'
  },
  {
    id: 'ex-legs-back-squat',
    name: 'Barbell Back Squat',
    muscleGroup: 'Legs',
    targetMuscles: 'Quadriceps, Glutes, Adductors, Core',
    equipment: 'Power Rack & Barbell',
    difficulty: 'Intermediate',
    description:
      'Premier lower-body compound lift driving leg strength, hip power, and systemic conditioning.',
    instructions: [
      'Position the barbell securely across your upper traps, unrack, and take two deliberate steps back.',
      'Brace your core, break at hips and knees together, and descend until hip crease passes knee depth.',
      'Drive upward evenly through mid-foot while keeping knees tracking over toes.'
    ],
    recommendedSets: 4,
    recommendedReps: '6–8',
    imageUrl: '/src/assets/images/exercise_legs_squat_1796755445076.jpg'
  },
  {
    id: 'ex-legs-rdl',
    name: 'Romanian Deadlift',
    muscleGroup: 'Legs',
    targetMuscles: 'Hamstrings, Glutes, Posterior Chain',
    equipment: 'Barbell or Dumbbells',
    difficulty: 'Intermediate',
    description:
      'Loaded hip hinge prioritizing hamstring lengthening and eccentric posterior-chain strength.',
    instructions: [
      'Hold the barbell at hip height with soft knees and shoulders locked down and back.',
      'Push your hips straight backward while sliding the bar close along your thighs until mid-shin.',
      'Drive hips forward powerfully by squeezing your glutes to return to upright posture.'
    ],
    recommendedSets: 3,
    recommendedReps: '8–10',
    imageUrl: '/src/assets/images/exercise_legs_squat_1796755445076.jpg'
  },
  {
    id: 'ex-legs-lunge',
    name: 'Walking Dumbbell Lunge',
    muscleGroup: 'Legs',
    targetMuscles: 'Quadriceps, Glutes, Hip Stabilizers',
    equipment: 'Dumbbells',
    difficulty: 'Beginner',
    description:
      'Unilateral leg movement improving single-leg balance, stride power, and symmetry.',
    instructions: [
      'Hold dumbbells at your sides and step forward into a controlled split stance.',
      'Lower your back knee gently toward the floor while keeping your front shin near vertical.',
      'Push forcefully through your front heel to step directly into the next repetition.'
    ],
    recommendedSets: 3,
    recommendedReps: '12 per leg',
    imageUrl: '/src/assets/images/exercise_legs_squat_1796755445076.jpg'
  },
  {
    id: 'ex-abs-hanging-raise',
    name: 'Hanging Leg Raise',
    muscleGroup: 'Abs',
    targetMuscles: 'Lower Rectus Abdominis, Hip Flexors, Obliques',
    equipment: 'Pull-Up Bar',
    difficulty: 'Intermediate',
    description:
      'Strict anti-swing core movement training pelvic tilt and deep abdominal strength.',
    instructions: [
      'Hang from a pull-up bar with shoulder-width grip and engage lats to stop swinging.',
      'Curl your pelvis upward as you raise straight or bent legs toward chest height.',
      'Lower slowly back to a dead hang without letting your torso rock backward.'
    ],
    recommendedSets: 3,
    recommendedReps: '10–15',
    imageUrl: 'svg:abs-hanging'
  },
  {
    id: 'ex-abs-cable-crunch',
    name: 'Kneeling Cable Crunch',
    muscleGroup: 'Abs',
    targetMuscles: 'Rectus Abdominis',
    equipment: 'Cable Pulley & Rope',
    difficulty: 'Beginner',
    description:
      'Progressively loadable flexion movement allowing measurable abdominal hypertrophy.',
    instructions: [
      'Kneel beneath a high pulley holding the rope ends near your temples with hips locked stationary.',
      'Round your thoracic spine downward, bringing elbows toward mid-thighs by flexing your abs.',
      'Pause at peak contraction and control the eccentric extension back upward.'
    ],
    recommendedSets: 3,
    recommendedReps: '12–15',
    imageUrl: 'svg:abs-crunch'
  },
  {
    id: 'ex-abs-plank-hold',
    name: 'RKC Weighted Plank',
    muscleGroup: 'Abs',
    targetMuscles: 'Transverse Abdominis, Rectus Abdominis, Obliques',
    equipment: 'Floor Mat',
    difficulty: 'Beginner',
    description:
      'High-tension isometric core brace building anti-extension spinal stability.',
    instructions: [
      'Set elbows directly beneath shoulders on a mat with forearms parallel and feet together.',
      'Posteriorly tilt your pelvis, squeeze glutes, and pull elbows mentally toward your toes.',
      'Maintain full-body isometric tension for 45 seconds without letting hips sag.'
    ],
    recommendedSets: 3,
    recommendedReps: '45s hold',
    imageUrl: 'svg:abs-plank'
  }
];

export const DEFAULT_DEMO_USER: UserProfile = {
  id: 'offline-demo-athlete',
  fullName: 'Demo Athlete',
  email: 'offline.demo@local.preview',
  avatarUrl: '',
  unitPreference: 'kg',
  weeklyGoal: 4,
  createdAt: new Date(Date.now() - 14 * 86400000).toISOString(),
};

function makeDayOffsetIso(daysAgo: number, hour = 18): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, 15, 0, 0);
  return d.toISOString();
}

export const INITIAL_DEMO_WORKOUTS: WorkoutSession[] = [
  {
    id: 'demo-w-1',
    title: 'Upper Push Power',
    notes: 'Focused on paused bench reps and controlled overhead lockout.',
    startedAt: makeDayOffsetIso(1, 17),
    completedAt: makeDayOffsetIso(1, 18),
    durationMinutes: 54,
    createdAt: makeDayOffsetIso(1, 18),
    totalSets: 6,
    totalVolumeKg: 2660,
    exercises: [
      {
        id: 'demo-we-1',
        exerciseId: 'ex-chest-bench-press',
        exerciseName: 'Barbell Bench Press',
        muscleGroup: 'Chest',
        imageUrl: '/src/assets/images/exercise_chest_bench_1796755443036.jpg',
        sets: [
          { id: 'ds-1', setNumber: 1, reps: 8, weightKg: 80, completed: true },
          { id: 'ds-2', setNumber: 2, reps: 8, weightKg: 85, completed: true },
          { id: 'ds-3', setNumber: 3, reps: 6, weightKg: 90, completed: true },
        ],
      },
      {
        id: 'demo-we-2',
        exerciseId: 'ex-shoulders-ohp',
        exerciseName: 'Standing Dumbbell Overhead Press',
        muscleGroup: 'Shoulders',
        imageUrl: '/src/assets/images/exercise_shoulders_press_1796755443859.jpg',
        sets: [
          { id: 'ds-4', setNumber: 1, reps: 10, weightKg: 24, completed: true },
          { id: 'ds-5', setNumber: 2, reps: 10, weightKg: 24, completed: true },
          { id: 'ds-6', setNumber: 3, reps: 8, weightKg: 26, completed: true },
        ],
      },
    ],
  },
  {
    id: 'demo-w-2',
    title: 'Lower Body Strength',
    notes: 'Solid squat depth and clean hinge tempo.',
    startedAt: makeDayOffsetIso(3, 18),
    completedAt: makeDayOffsetIso(3, 19),
    durationMinutes: 62,
    createdAt: makeDayOffsetIso(3, 19),
    totalSets: 6,
    totalVolumeKg: 4920,
    exercises: [
      {
        id: 'demo-we-3',
        exerciseId: 'ex-legs-back-squat',
        exerciseName: 'Barbell Back Squat',
        muscleGroup: 'Legs',
        imageUrl: '/src/assets/images/exercise_legs_squat_1796755445076.jpg',
        sets: [
          { id: 'ds-7', setNumber: 1, reps: 8, weightKg: 100, completed: true },
          { id: 'ds-8', setNumber: 2, reps: 8, weightKg: 110, completed: true },
          { id: 'ds-9', setNumber: 3, reps: 6, weightKg: 120, completed: true },
        ],
      },
      {
        id: 'demo-we-4',
        exerciseId: 'ex-legs-rdl',
        exerciseName: 'Romanian Deadlift',
        muscleGroup: 'Legs',
        imageUrl: '/src/assets/images/exercise_legs_squat_1796755445076.jpg',
        sets: [
          { id: 'ds-10', setNumber: 1, reps: 10, weightKg: 80, completed: true },
          { id: 'ds-11', setNumber: 2, reps: 10, weightKg: 85, completed: true },
          { id: 'ds-12', setNumber: 3, reps: 10, weightKg: 85, completed: true },
        ],
      },
    ],
  },
  {
    id: 'demo-w-3',
    title: 'Pull & Arms Hypertrophy',
    notes: 'Strict scapular retraction on barbell rows.',
    startedAt: makeDayOffsetIso(5, 17),
    completedAt: makeDayOffsetIso(5, 18),
    durationMinutes: 48,
    createdAt: makeDayOffsetIso(5, 18),
    totalSets: 5,
    totalVolumeKg: 2140,
    exercises: [
      {
        id: 'demo-we-5',
        exerciseId: 'ex-back-barbell-row',
        exerciseName: 'Bent-Over Barbell Row',
        muscleGroup: 'Back',
        imageUrl: '/src/assets/images/exercise_back_deadlift_1796755441851.jpg',
        sets: [
          { id: 'ds-13', setNumber: 1, reps: 10, weightKg: 70, completed: true },
          { id: 'ds-14', setNumber: 2, reps: 10, weightKg: 75, completed: true },
          { id: 'ds-15', setNumber: 3, reps: 8, weightKg: 75, completed: true },
        ],
      },
      {
        id: 'demo-we-6',
        exerciseId: 'ex-arms-db-curl',
        exerciseName: 'Alternating Dumbbell Bicep Curl',
        muscleGroup: 'Arms',
        imageUrl: '/src/assets/images/exercise_arms_curl_1796755443537.jpg',
        sets: [
          { id: 'ds-16', setNumber: 1, reps: 12, weightKg: 14, completed: true },
          { id: 'ds-17', setNumber: 2, reps: 12, weightKg: 14, completed: true },
        ],
      },
    ],
  },
];

export function loadOfflineUser(): UserProfile {
  try {
    const raw = localStorage.getItem(OFFLINE_DEMO_USER_KEY);
    if (raw) return JSON.parse(raw) as UserProfile;
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_DEMO_USER;
}

export function saveOfflineUser(user: UserProfile): void {
  try {
    localStorage.setItem(OFFLINE_DEMO_USER_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadOfflineWorkouts(): WorkoutSession[] {
  try {
    const raw = localStorage.getItem(OFFLINE_DEMO_WORKOUTS_KEY);
    if (raw) return JSON.parse(raw) as WorkoutSession[];
  } catch {
    // Ignore storage read errors
  }
  return INITIAL_DEMO_WORKOUTS;
}

export function saveOfflineWorkouts(workouts: WorkoutSession[]): void {
  try {
    localStorage.setItem(OFFLINE_DEMO_WORKOUTS_KEY, JSON.stringify(workouts));
  } catch {
    // Ignore storage quota errors
  }
}
