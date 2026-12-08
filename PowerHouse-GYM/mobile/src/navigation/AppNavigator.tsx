import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Activity, Dumbbell, History, Home, User } from 'lucide-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { LoginScreen, RegisterScreen, WelcomeScreen } from '../screens/AuthScreens';
import {
  DashboardScreen,
  ExerciseDetailScreen,
  ExercisesScreen,
  ProfileScreen,
  WorkoutHistoryScreen,
  WorkoutTrackerScreen,
} from '../screens/MainScreens';
import type { Exercise, WorkoutExerciseItem } from '../types';

const AuthStack = createNativeStackNavigator();
const RootTabs = createBottomTabNavigator();
const ExerciseStack = createNativeStackNavigator();

const PowerHouseTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: '#DC2626',
    background: '#0A0A0C',
    card: '#0E1015',
    text: '#FFFFFF',
    border: 'rgba(255,255,255,0.1)',
    notification: '#DC2626',
  },
};

const linking = {
  prefixes: ['powerhousegym://'],
  config: {
    screens: {
      Home: 'home',
      ExercisesTab: 'exercises',
      Track: 'track',
      History: 'history',
      Profile: 'profile',
    },
  },
};

export function AppNavigator() {
  const { user, isLoading } = useAuth();
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [draftExercises, setDraftExercises] = useState<WorkoutExerciseItem[]>([]);

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: '#0A0A0C',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator color="#DC2626" size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer theme={PowerHouseTheme} linking={linking}>
      {!user ? (
        <AuthStack.Navigator screenOptions={{ headerStyle: { backgroundColor: '#0E1015' }, headerTintColor: '#FFFFFF' }}>
          <AuthStack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
          <AuthStack.Screen name="Login" component={LoginScreen} options={{ title: 'Sign In' }} />
          <AuthStack.Screen name="Register" component={RegisterScreen} options={{ title: 'Create Account' }} />
        </AuthStack.Navigator>
      ) : (
        <RootTabs.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: '#0E1015' },
            headerTintColor: '#FFFFFF',
            tabBarStyle: { backgroundColor: '#0E1015', borderTopColor: 'rgba(255,255,255,0.1)' },
            tabBarActiveTintColor: '#DC2626',
            tabBarInactiveTintColor: '#71717A',
          }}
        >
          <RootTabs.Screen
            name="Home"
            component={DashboardScreen}
            options={{
              title: 'Dashboard',
              tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
            }}
          />

          <RootTabs.Screen
            name="ExercisesTab"
            options={{
              title: 'Exercises',
              headerShown: false,
              tabBarIcon: ({ color, size }) => <Dumbbell size={size} color={color} />,
            }}
          >
            {({ navigation: tabNav }) => (
              <ExerciseStack.Navigator
                screenOptions={{ headerStyle: { backgroundColor: '#0E1015' }, headerTintColor: '#FFFFFF' }}
              >
                <ExerciseStack.Screen name="ExerciseList" options={{ title: 'Exercise Library' }}>
                  {({ navigation: stackNav }) => (
                    <ExercisesScreen
                      onSelectExercise={(ex) => {
                        setSelectedExercise(ex);
                        stackNav.navigate('ExerciseDetail');
                      }}
                    />
                  )}
                </ExerciseStack.Screen>
                <ExerciseStack.Screen name="ExerciseDetail" options={{ title: 'Exercise Details' }}>
                  {() =>
                    selectedExercise ? (
                      <ExerciseDetailScreen
                        exercise={selectedExercise}
                        onAddToWorkout={(ex) => {
                          setDraftExercises((prev) => [
                            ...prev,
                            {
                              id: `we-${Date.now()}`,
                              exerciseId: ex.id,
                              exerciseName: ex.name,
                              muscleGroup: ex.muscleGroup,
                              sets: [
                                { id: `s-${Date.now()}-1`, setNumber: 1, reps: 10, weightKg: 20, completed: true },
                              ],
                            },
                          ]);
                          tabNav.navigate('Track');
                        }}
                      />
                    ) : null
                  }
                </ExerciseStack.Screen>
              </ExerciseStack.Navigator>
            )}
          </RootTabs.Screen>

          <RootTabs.Screen
            name="Track"
            options={{
              title: 'Track',
              tabBarIcon: ({ color, size }) => <Activity size={size} color={color} />,
            }}
          >
            {({ navigation }) => (
              <WorkoutTrackerScreen
                draftExercises={draftExercises}
                setDraftExercises={setDraftExercises}
                onSaved={() => navigation.navigate('History')}
              />
            )}
          </RootTabs.Screen>

          <RootTabs.Screen
            name="History"
            component={WorkoutHistoryScreen}
            options={{
              title: 'History',
              tabBarIcon: ({ color, size }) => <History size={size} color={color} />,
            }}
          />

          <RootTabs.Screen
            name="Profile"
            component={ProfileScreen}
            options={{
              title: 'Profile',
              tabBarIcon: ({ color, size }) => <User size={size} color={color} />,
            }}
          />
        </RootTabs.Navigator>
      )}
    </NavigationContainer>
  );
}
