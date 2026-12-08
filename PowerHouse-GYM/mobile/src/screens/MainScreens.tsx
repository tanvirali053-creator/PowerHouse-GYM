import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Dumbbell, Plus, Search, Trash2 } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { API_BASE_URL } from '../config/api';
import { useAuth } from '../contexts/AuthContext';
import { OFFLINE_SAMPLE_EXERCISES } from '../data/exercises';
import { apiClient } from '../services/apiClient';
import type { Exercise, MuscleGroup, WorkoutExerciseItem, WorkoutSession } from '../types';

const DEMO_WORKOUTS_KEY = 'powerhouse_offline_demo_workouts';
const GROUPS: Array<MuscleGroup | 'All'> = ['All', 'Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Abs'];

export function useWorkoutStore() {
  const { user, isOfflineDemo } = useAuth();
  const [exercises, setExercises] = useState<Exercise[]>(OFFLINE_SAMPLE_EXERCISES);
  const [workouts, setWorkouts] = useState<WorkoutSession[]>([]);
  const [loading, setLoading] = useState(false);

  const reload = async () => {
    if (!user) return;
    setLoading(true);
    try {
      if (isOfflineDemo) {
        setExercises(OFFLINE_SAMPLE_EXERCISES);
        const raw = await AsyncStorage.getItem(DEMO_WORKOUTS_KEY);
        setWorkouts(raw ? (JSON.parse(raw) as WorkoutSession[]) : []);
        return;
      }
      const [exRes, woRes] = await Promise.all([
        apiClient.get<{ exercises: Exercise[] }>('/exercises'),
        apiClient.get<{ workouts: WorkoutSession[] }>('/workouts'),
      ]);
      setExercises(exRes.data.exercises?.length ? exRes.data.exercises : OFFLINE_SAMPLE_EXERCISES);
      setWorkouts(woRes.data.workouts || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
  }, [user?.id, isOfflineDemo]);

  return { exercises, workouts, loading, reload, setWorkouts };
}

export function DashboardScreen({
  navigation,
}: {
  navigation: { navigate: (tab: string) => void };
}) {
  const { user, isOfflineDemo } = useAuth();
  const { workouts, exercises } = useWorkoutStore();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  const totalVolumeKg = workouts.reduce((sum, w) => sum + w.totalVolumeKg, 0);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {isOfflineDemo ? (
        <View style={styles.demoBanner}>
          <Text style={styles.demoBannerText}>
            Offline Demo Mode active — local device sample data only.
          </Text>
        </View>
      ) : null}

      <View style={styles.heroCard}>
        <Text style={styles.kicker}>PowerHouse GYM</Text>
        <Text style={styles.title}>Welcome back, {user?.fullName.split(' ')[0]}</Text>
        <Text style={styles.subtitle}>
          {workouts.length} workouts logged · {Math.round(totalVolumeKg)} kg total volume
        </Text>
        <Pressable style={styles.primaryBtn} onPress={() => navigation.navigate('Track')}>
          <Plus size={18} color="#FFFFFF" />
          <Text style={styles.primaryBtnText}>Start Workout Session</Text>
        </Pressable>
      </View>

      <View style={[styles.gridRow, isWide && styles.gridWide]}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Total Workouts</Text>
          <Text style={styles.statValue}>{workouts.length}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Weekly Goal</Text>
          <Text style={styles.statValue}>{user?.weeklyGoal || 4} / wk</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Exercise Library</Text>
          <Text style={styles.statValue}>{exercises.length}</Text>
        </View>
      </View>
    </ScrollView>
  );
}

export function ExercisesScreen({
  onSelectExercise,
}: {
  onSelectExercise: (ex: Exercise) => void;
}) {
  const { exercises } = useWorkoutStore();
  const [group, setGroup] = useState<MuscleGroup | 'All'>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exercises.filter((ex) => {
      if (group !== 'All' && ex.muscleGroup !== group) return false;
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.targetMuscles.toLowerCase().includes(q) ||
        ex.equipment.toLowerCase().includes(q)
      );
    });
  }, [exercises, group, query]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Exercise Library</Text>

      <View style={styles.searchBox}>
        <Search size={18} color="#71717A" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search exercises or muscles..."
          placeholderTextColor="#71717A"
          value={query}
          onChangeText={setQuery}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 12 }}>
        {GROUPS.map((g) => (
          <Pressable
            key={g}
            onPress={() => setGroup(g)}
            style={[styles.filterTab, group === g && styles.filterTabActive]}
          >
            <Text style={[styles.filterText, group === g && styles.filterTextActive]}>{g}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {filtered.map((ex) => (
        <Pressable key={ex.id} style={styles.listCard} onPress={() => onSelectExercise(ex)}>
          <View style={styles.iconCircle}>
            <Dumbbell size={18} color="#DC2626" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardMeta}>
              {ex.muscleGroup} · {ex.equipment}
            </Text>
            <Text style={styles.cardTitle}>{ex.name}</Text>
            <Text style={styles.cardDesc} numberOfLines={2}>
              {ex.description}
            </Text>
          </View>
        </Pressable>
      ))}
    </ScrollView>
  );
}

export function ExerciseDetailScreen({
  exercise,
  onAddToWorkout,
}: {
  exercise: Exercise;
  onAddToWorkout: (ex: Exercise) => void;
}) {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.kicker}>
        {exercise.muscleGroup} · {exercise.equipment} · {exercise.difficulty}
      </Text>
      <Text style={styles.title}>{exercise.name}</Text>
      <Text style={styles.subtitle}>{exercise.description}</Text>

      <View style={styles.listCard}>
        <View style={{ flex: 1 }}>
          <Text style={styles.statLabel}>Target Muscles</Text>
          <Text style={styles.cardTitle}>{exercise.targetMuscles}</Text>
          <Text style={[styles.statLabel, { marginTop: 12 }]}>Recommended Sets &amp; Reps</Text>
          <Text style={styles.cardTitle}>
            {exercise.recommendedSets} sets × {exercise.recommendedReps} reps
          </Text>
        </View>
      </View>

      <Text style={[styles.cardTitle, { marginTop: 16, marginBottom: 8 }]}>Instructions</Text>
      {exercise.instructions.map((step, i) => (
        <View key={i} style={styles.stepRow}>
          <Text style={styles.stepIndex}>0{i + 1}.</Text>
          <Text style={styles.stepText}>{step}</Text>
        </View>
      ))}

      <Pressable style={[styles.primaryBtn, { marginTop: 20 }]} onPress={() => onAddToWorkout(exercise)}>
        <Plus size={18} color="#FFFFFF" />
        <Text style={styles.primaryBtnText}>Add to Active Workout</Text>
      </Pressable>
    </ScrollView>
  );
}

export function WorkoutTrackerScreen({
  draftExercises,
  setDraftExercises,
  onSaved,
}: {
  draftExercises: WorkoutExerciseItem[];
  setDraftExercises: React.Dispatch<React.SetStateAction<WorkoutExerciseItem[]>>;
  onSaved: () => void;
}) {
  const { isOfflineDemo } = useAuth();
  const { exercises, reload } = useWorkoutStore();
  const [title, setTitle] = useState('Strength Session');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const addExercise = (ex: Exercise) => {
    setDraftExercises((prev) => [
      ...prev,
      {
        id: `we-${Date.now()}`,
        exerciseId: ex.id,
        exerciseName: ex.name,
        muscleGroup: ex.muscleGroup,
        sets: [
          { id: `s-${Date.now()}-1`, setNumber: 1, reps: 10, weightKg: 20, completed: true },
          { id: `s-${Date.now()}-2`, setNumber: 2, reps: 10, weightKg: 20, completed: true },
        ],
      },
    ]);
  };

  const addSet = (weId: string) => {
    setDraftExercises((prev) =>
      prev.map((item) =>
        item.id === weId
          ? {
              ...item,
              sets: [
                ...item.sets,
                {
                  id: `s-${Date.now()}`,
                  setNumber: item.sets.length + 1,
                  reps: 10,
                  weightKg: 20,
                  completed: true,
                },
              ],
            }
          : item
      )
    );
  };

  const updateSetValue = (weId: string, setId: string, field: 'reps' | 'weightKg', raw: string) => {
    const num = Math.max(0, Number(raw) || 0);
    setDraftExercises((prev) =>
      prev.map((item) =>
        item.id === weId
          ? {
              ...item,
              sets: item.sets.map((s) => (s.id === setId ? { ...s, [field]: num } : s)),
            }
          : item
      )
    );
  };

  const saveWorkout = async () => {
    if (draftExercises.length === 0) {
      setErrorMsg('Add at least one exercise before saving.');
      return;
    }
    setErrorMsg(null);
    setSaving(true);
    try {
      const payload = {
        title: title.trim() || 'Strength Session',
        startedAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
        durationMinutes: 45,
        exercises: draftExercises.map((ex) => ({
          exerciseId: ex.exerciseId,
          sets: ex.sets.map((s) => ({ reps: s.reps, weightKg: s.weightKg, completed: true })),
        })),
      };

      if (isOfflineDemo) {
        const raw = await AsyncStorage.getItem(DEMO_WORKOUTS_KEY);
        const existing = raw ? (JSON.parse(raw) as WorkoutSession[]) : [];
        const totalSets = draftExercises.reduce((acc, e) => acc + e.sets.length, 0);
        const totalVolumeKg = draftExercises.reduce(
          (acc, e) => acc + e.sets.reduce((sA, s) => sA + s.reps * s.weightKg, 0),
          0
        );
        const next: WorkoutSession = {
          id: `demo-${Date.now()}`,
          title: payload.title,
          notes: '',
          startedAt: payload.startedAt,
          completedAt: payload.completedAt,
          durationMinutes: 45,
          totalSets,
          totalVolumeKg,
          exercises: draftExercises,
        };
        await AsyncStorage.setItem(DEMO_WORKOUTS_KEY, JSON.stringify([next, ...existing]));
      } else {
        await apiClient.post('/workouts', payload);
      }

      setDraftExercises([]);
      await reload();
      onSaved();
    } catch {
      setErrorMsg('Unable to save workout session.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Workout Tracker</Text>
      {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

      <TextInput
        style={styles.textInput}
        value={title}
        onChangeText={setTitle}
        placeholder="Workout title"
        placeholderTextColor="#71717A"
      />

      {draftExercises.map((item) => (
        <View key={item.id} style={styles.workoutBlock}>
          <Text style={styles.cardTitle}>{item.exerciseName}</Text>
          {item.sets.map((s) => (
            <View key={s.id} style={styles.setRow}>
              <Text style={styles.setNum}>#{s.setNumber}</Text>
              <TextInput
                style={styles.setInput}
                keyboardType="numeric"
                value={String(s.weightKg)}
                onChangeText={(v) => updateSetValue(item.id, s.id, 'weightKg', v)}
                placeholder="kg"
                placeholderTextColor="#71717A"
              />
              <TextInput
                style={styles.setInput}
                keyboardType="numeric"
                value={String(s.reps)}
                onChangeText={(v) => updateSetValue(item.id, s.id, 'reps', v)}
                placeholder="reps"
                placeholderTextColor="#71717A"
              />
            </View>
          ))}
          <Pressable style={styles.smallBtn} onPress={() => addSet(item.id)}>
            <Text style={styles.smallBtnText}>+ Add Set</Text>
          </Pressable>
        </View>
      ))}

      <Text style={[styles.statLabel, { marginTop: 12, marginBottom: 8 }]}>Quick Add Exercise</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {exercises.slice(0, 6).map((ex) => (
          <Pressable key={ex.id} style={styles.filterTab} onPress={() => addExercise(ex)}>
            <Text style={styles.filterText}>+ {ex.name}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <Pressable style={[styles.primaryBtn, { marginTop: 20 }]} disabled={saving} onPress={saveWorkout}>
        {saving ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryBtnText}>Finish &amp; Save Workout</Text>}
      </Pressable>
    </ScrollView>
  );
}

export function WorkoutHistoryScreen() {
  const { isOfflineDemo } = useAuth();
  const { workouts, setWorkouts } = useWorkoutStore();

  const handleDelete = async (id: string) => {
    if (isOfflineDemo) {
      const next = workouts.filter((w) => w.id !== id);
      await AsyncStorage.setItem(DEMO_WORKOUTS_KEY, JSON.stringify(next));
      setWorkouts(next);
      return;
    }
    await apiClient.delete(`/workouts/${id}`);
    setWorkouts((prev) => prev.filter((w) => w.id !== id));
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Workout History</Text>
      {workouts.length === 0 ? (
        <Text style={styles.subtitle}>No completed workouts saved yet.</Text>
      ) : (
        workouts.map((w) => (
          <View key={w.id} style={styles.listCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardMeta}>
                {new Date(w.completedAt).toLocaleDateString()} · {w.totalSets} sets · {w.totalVolumeKg} kg
              </Text>
              <Text style={styles.cardTitle}>{w.title}</Text>
            </View>
            <Pressable onPress={() => handleDelete(w.id)} style={{ padding: 8 }}>
              <Trash2 size={18} color="#F87171" />
            </Pressable>
          </View>
        ))
      )}
    </ScrollView>
  );
}

export function ProfileScreen() {
  const { user, updateProfile, logout } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [status, setStatus] = useState<string | null>(null);

  const pickAvatar = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setStatus('Photo library permission is required to choose a profile image.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
      base64: true,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const uri = asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri;
      await updateProfile({ avatarUrl: uri });
      setStatus('Profile photo updated.');
    }
  };

  const saveName = async () => {
    await updateProfile({ fullName: fullName.trim() });
    setStatus('Profile saved.');
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Profile &amp; Settings</Text>
      {status ? <Text style={styles.successText}>{status}</Text> : null}

      <View style={styles.listCard}>
        {user?.avatarUrl ? (
          <Image source={{ uri: user.avatarUrl }} style={styles.avatar} />
        ) : (
          <View style={styles.avatar} />
        )}
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>{user?.fullName}</Text>
          <Text style={styles.cardMeta}>{user?.email}</Text>
        </View>
        <Pressable style={styles.smallBtn} onPress={pickAvatar}>
          <Camera size={16} color="#FFFFFF" />
        </Pressable>
      </View>

      <Text style={styles.statLabel}>Full Name</Text>
      <TextInput
        style={styles.textInput}
        value={fullName}
        onChangeText={setFullName}
        placeholderTextColor="#71717A"
      />
      <Pressable style={styles.primaryBtn} onPress={saveName}>
        <Text style={styles.primaryBtnText}>Save Profile Changes</Text>
      </Pressable>

      <Text style={[styles.cardMeta, { marginTop: 16 }]}>API Endpoint: {API_BASE_URL}</Text>

      <Pressable style={styles.logoutBtn} onPress={() => logout()}>
        <Text style={styles.logoutText}>Sign Out</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0A0A0C' },
  content: { padding: 20, maxWidth: 960, width: '100%', alignSelf: 'center', paddingBottom: 48 },
  demoBanner: {
    backgroundColor: 'rgba(120, 53, 15, 0.35)',
    borderColor: 'rgba(245, 158, 11, 0.35)',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  demoBannerText: { color: '#FDE68A', fontSize: 12 },
  heroCard: {
    backgroundColor: '#12141A',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    padding: 20,
    marginBottom: 16,
  },
  kicker: { color: '#F87171', fontSize: 12, fontWeight: '600', marginBottom: 6 },
  title: { color: '#FFFFFF', fontSize: 26, fontWeight: '800', marginBottom: 6 },
  subtitle: { color: '#A1A1AA', fontSize: 14, lineHeight: 20, marginBottom: 16 },
  gridRow: { gap: 12 },
  gridWide: { flexDirection: 'row' },
  statCard: {
    flex: 1,
    backgroundColor: '#12141A',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    padding: 16,
  },
  statLabel: { color: '#A1A1AA', fontSize: 12 },
  statValue: { color: '#FFFFFF', fontSize: 24, fontWeight: '700', marginTop: 6 },
  primaryBtn: {
    minHeight: 48,
    backgroundColor: '#DC2626',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#12141A',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12,
    paddingHorizontal: 12,
    gap: 8,
    marginTop: 10,
  },
  searchInput: { flex: 1, color: '#FFFFFF', height: 44, fontSize: 14 },
  filterTab: {
    backgroundColor: '#12141A',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
  },
  filterTabActive: { backgroundColor: '#DC2626', borderColor: '#DC2626' },
  filterText: { color: '#A1A1AA', fontSize: 13, fontWeight: '600' },
  filterTextActive: { color: '#FFFFFF' },
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#12141A',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    padding: 16,
    marginBottom: 12,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(220,38,38,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardMeta: { color: '#A1A1AA', fontSize: 12 },
  cardTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '700', marginTop: 2 },
  cardDesc: { color: '#A1A1AA', fontSize: 13, marginTop: 4 },
  stepRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  stepIndex: { color: '#F87171', fontWeight: '700', fontSize: 13 },
  stepText: { color: '#D4D4D8', fontSize: 14, flex: 1, lineHeight: 20 },
  textInput: {
    backgroundColor: '#12141A',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12,
    color: '#FFFFFF',
    padding: 12,
    fontSize: 14,
    marginVertical: 10,
  },
  workoutBlock: {
    backgroundColor: '#12141A',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    padding: 14,
    marginBottom: 12,
  },
  setRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  setNum: { color: '#A1A1AA', width: 28, fontWeight: '700' },
  setInput: {
    flex: 1,
    backgroundColor: '#171A22',
    borderRadius: 8,
    color: '#FFFFFF',
    padding: 10,
    fontSize: 14,
  },
  smallBtn: {
    marginTop: 10,
    backgroundColor: '#171A22',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignSelf: 'flex-start',
  },
  smallBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  avatar: { width: 52, height: 52, borderRadius: 14, backgroundColor: '#27272A' },
  logoutBtn: {
    marginTop: 20,
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: { color: '#FCA5A5', fontWeight: '700' },
  errorText: { color: '#F87171', marginBottom: 8 },
  successText: { color: '#6EE7B7', marginBottom: 10 },
});
