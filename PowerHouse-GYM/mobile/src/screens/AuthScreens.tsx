import { yupResolver } from '@hookform/resolvers/yup';
import { Dumbbell, Eye, EyeOff } from 'lucide-react-native';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import * as yup from 'yup';
import { useAuth } from '../contexts/AuthContext';

const loginSchema = yup.object({
  email: yup.string().trim().email('Enter a valid email').required('Email is required'),
  password: yup.string().min(6, 'Minimum 6 characters').required('Password is required'),
});

const registerSchema = yup.object({
  fullName: yup.string().trim().min(2, 'Minimum 2 characters').required('Full name is required'),
  email: yup.string().trim().email('Enter a valid email').required('Email is required'),
  password: yup.string().min(6, 'Minimum 6 characters').required('Password is required'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'Passwords do not match')
    .required('Confirm your password'),
});

export function WelcomeScreen({ navigation }: { navigation: { navigate: (screen: string) => void } }) {
  const { enterOfflineDemo } = useAuth();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer} style={styles.root}>
      <View style={[styles.card, isWide && styles.wideCard]}>
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <Dumbbell size={22} color="#FFFFFF" />
          </View>
          <Text style={styles.brandTitle}>PowerHouse GYM</Text>
        </View>

        <Text style={styles.heroTitle}>Train with structure. Log every lift.</Text>
        <Text style={styles.heroSubtitle}>
          Cross-platform strength training companion for Web and Android Expo Go. Track sets,
          repetitions, weights, and weekly volume in real time.
        </Text>

        <Pressable
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
          onPress={() => navigation.navigate('Register')}
        >
          <Text style={styles.primaryBtnText}>Create Account</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.secondaryBtnText}>Sign In</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.ghostBtn, pressed && styles.pressed]}
          onPress={() => enterOfflineDemo()}
        >
          <Text style={styles.ghostBtnText}>Continue in Offline Demo Mode</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

export function LoginScreen({ navigation }: { navigation: { navigate: (screen: string) => void } }) {
  const { login } = useAuth();
  const [showPw, setShowPw] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: { email: string; password: string }) => {
    setErrorMsg(null);
    try {
      await login(values.email, values.password);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'Unable to sign in. Check server connection and credentials.';
      setErrorMsg(msg);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.root}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.card}>
          <Text style={styles.screenHeading}>Sign In</Text>
          <Text style={styles.screenSub}>Access your synced PowerHouse GYM training log.</Text>

          {errorMsg ? <Text style={styles.errorBox}>{errorMsg}</Text> : null}

          <Text style={styles.label}>Email</Text>
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={styles.input}
                placeholder="athlete@example.com"
                placeholderTextColor="#71717A"
                autoCapitalize="none"
                keyboardType="email-address"
                value={value}
                onChangeText={onChange}
              />
            )}
          />
          {errors.email ? <Text style={styles.fieldError}>{errors.email.message}</Text> : null}

          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordRow}>
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  style={[styles.input, { flex: 1, marginBottom: 0 }]}
                  placeholder="Enter password"
                  placeholderTextColor="#71717A"
                  secureTextEntry={!showPw}
                  value={value}
                  onChangeText={onChange}
                />
              )}
            />
            <Pressable style={styles.eyeBtn} onPress={() => setShowPw((p) => !p)}>
              {showPw ? <EyeOff size={18} color="#A1A1AA" /> : <Eye size={18} color="#A1A1AA" />}
            </Pressable>
          </View>
          {errors.password ? <Text style={styles.fieldError}>{errors.password.message}</Text> : null}

          <Pressable
            style={[styles.primaryBtn, { marginTop: 20 }]}
            disabled={isSubmitting}
            onPress={handleSubmit(onSubmit)}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryBtnText}>Sign In</Text>
            )}
          </Pressable>

          <Pressable style={styles.linkRow} onPress={() => navigation.navigate('Register')}>
            <Text style={styles.linkText}>Need an account? Create one</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function RegisterScreen({ navigation }: { navigation: { navigate: (screen: string) => void } }) {
  const { register } = useAuth();
  const [showPw, setShowPw] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(registerSchema),
    defaultValues: { fullName: '', email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async (values: { fullName: string; email: string; password: string }) => {
    setErrorMsg(null);
    try {
      await register(values.fullName, values.email, values.password);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'Unable to create account. Ensure the backend server is running.';
      setErrorMsg(msg);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.root}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.card}>
          <Text style={styles.screenHeading}>Create Account</Text>
          <Text style={styles.screenSub}>Register to sync workouts across Web and Android.</Text>

          {errorMsg ? <Text style={styles.errorBox}>{errorMsg}</Text> : null}

          <Text style={styles.label}>Full Name</Text>
          <Controller
            control={control}
            name="fullName"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={styles.input}
                placeholder="Alex Mercer"
                placeholderTextColor="#71717A"
                value={value}
                onChangeText={onChange}
              />
            )}
          />
          {errors.fullName ? <Text style={styles.fieldError}>{errors.fullName.message}</Text> : null}

          <Text style={styles.label}>Email</Text>
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={styles.input}
                placeholder="alex@example.com"
                placeholderTextColor="#71717A"
                autoCapitalize="none"
                keyboardType="email-address"
                value={value}
                onChangeText={onChange}
              />
            )}
          />
          {errors.email ? <Text style={styles.fieldError}>{errors.email.message}</Text> : null}

          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordRow}>
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  style={[styles.input, { flex: 1, marginBottom: 0 }]}
                  placeholder="Minimum 6 characters"
                  placeholderTextColor="#71717A"
                  secureTextEntry={!showPw}
                  value={value}
                  onChangeText={onChange}
                />
              )}
            />
            <Pressable style={styles.eyeBtn} onPress={() => setShowPw((p) => !p)}>
              {showPw ? <EyeOff size={18} color="#A1A1AA" /> : <Eye size={18} color="#A1A1AA" />}
            </Pressable>
          </View>
          {errors.password ? <Text style={styles.fieldError}>{errors.password.message}</Text> : null}

          <Text style={styles.label}>Confirm Password</Text>
          <Controller
            control={control}
            name="confirmPassword"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={styles.input}
                placeholder="Repeat password"
                placeholderTextColor="#71717A"
                secureTextEntry={!showPw}
                value={value}
                onChangeText={onChange}
              />
            )}
          />
          {errors.confirmPassword ? (
            <Text style={styles.fieldError}>{errors.confirmPassword.message}</Text>
          ) : null}

          <Pressable
            style={[styles.primaryBtn, { marginTop: 20 }]}
            disabled={isSubmitting}
            onPress={handleSubmit(onSubmit)}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryBtnText}>Create Account</Text>
            )}
          </Pressable>

          <Pressable style={styles.linkRow} onPress={() => navigation.navigate('Login')}>
            <Text style={styles.linkText}>Already have an account? Sign in</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0A0A0C' },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: '#12141A',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    padding: 24,
  },
  wideCard: { maxWidth: 540, padding: 32 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 },
  logoBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#DC2626',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  heroTitle: { color: '#FFFFFF', fontSize: 28, fontWeight: '800', lineHeight: 34 },
  heroSubtitle: { color: '#A1A1AA', fontSize: 14, lineHeight: 22, marginTop: 10, marginBottom: 24 },
  screenHeading: { color: '#FFFFFF', fontSize: 24, fontWeight: '700' },
  screenSub: { color: '#A1A1AA', fontSize: 14, marginTop: 4, marginBottom: 16 },
  label: { color: '#D4D4D8', fontSize: 13, fontWeight: '600', marginTop: 12, marginBottom: 6 },
  input: {
    backgroundColor: '#171A22',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12,
    color: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    minHeight: 46,
  },
  passwordRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eyeBtn: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#171A22',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtn: {
    minHeight: 48,
    backgroundColor: '#DC2626',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  secondaryBtn: {
    minHeight: 48,
    backgroundColor: '#171A22',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  secondaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  ghostBtn: {
    minHeight: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ghostBtnText: { color: '#A1A1AA', fontSize: 13, fontWeight: '600' },
  pressed: { opacity: 0.85 },
  errorBox: {
    backgroundColor: 'rgba(127,29,29,0.45)',
    borderColor: 'rgba(239,68,68,0.4)',
    borderWidth: 1,
    borderRadius: 12,
    color: '#FECACA',
    padding: 12,
    fontSize: 13,
    marginBottom: 8,
  },
  fieldError: { color: '#F87171', fontSize: 12, marginTop: 4 },
  linkRow: { alignItems: 'center', paddingVertical: 10 },
  linkText: { color: '#F87171', fontSize: 13, fontWeight: '600' },
});
