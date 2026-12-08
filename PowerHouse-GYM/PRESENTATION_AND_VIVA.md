# PowerHouse GYM — University Presentation & Viva Guide

## 1. Technical Explanation

### Project Overview
**PowerHouse GYM** is a full-stack, cross-platform fitness and strength training application. From a single TypeScript codebase, it runs in web browsers and on Android devices via Expo Go, connected to a shared Node.js, Express, and SQLite backend.

### Problem Being Solved
Many gym-goers track sets and weights in scattered notes apps or paper notebooks, making it hard to measure weekly consistency, total training volume, or proper exercise technique across devices.

### Proposed Solution
PowerHouse GYM provides one structured workspace that combines a categorized exercise reference library (with muscle targets and step-by-step instructions), a live workout session logger (sets, reps, and weights), workout history editing, and user profile management synced to a relational SQLite database.

### Technologies Used
- **Frontend**: React Native, Expo, TypeScript, React Navigation, React Hook Form, Yup, Axios, React Native Web.
- **Backend**: Node.js, Express.js, REST API architecture.
- **Database**: SQLite (`node:sqlite`) with normalized relational tables and foreign key constraints.
- **Security**: `bcryptjs` password hashing, JWT access tokens (15 minutes) + rotating refresh tokens (7 days), `expo-secure-store` on Android native.

### Frontend Architecture
- **Context Layer**: `AuthContext` manages user session state, token refresh, and Offline Demo Mode isolation.
- **Service Layer**: `apiClient.ts` configures Axios with request interceptors (attaching Bearer tokens) and response interceptors (automatic single-flight token refresh on `401`).
- **Navigation & Responsive UI**: `AppNavigator.tsx` connects React Navigation stack and tab navigators with Web URL linking and responsive dimensions.

### Backend Architecture
- **Express REST API**: Modular routes for authentication (`/api/auth/*`), user profiles (`/api/profile`), exercises (`/api/exercises`), and workout CRUD (`/api/workouts`).
- **Middleware**: `requireAuth` validates JWT signatures and confirms user existence before protected operations.

### Database Schema
Six relational tables in SQLite:
1. `users` — user profile, hashed password, unit preference (`kg`/`lbs`), weekly goal.
2. `refresh_tokens` — SHA-256 hashed refresh tokens with expiry and revocation flags.
3. `exercises` — seeded movement catalog across 6 muscle groups.
4. `workouts` — workout session headers linked to `users.id`.
5. `workout_exercises` — ordered exercises inside a workout.
6. `workout_sets` — individual set number, reps, weight (`kg`), and completion status.

### Authentication Flow
1. User registers or logs in -> server verifies password with `bcrypt.compare`.
2. Server issues a short-lived **Access Token** and a **Refresh Token** stored hashed in SQLite.
3. Mobile stores the refresh token in **Expo SecureStore**; Web keeps access tokens in memory (and `HttpOnly` refresh cookies on the hosted web app).
4. Logout revokes the refresh token on the server and clears client tokens.

### Future Improvements
- Rest timer notifications between working sets.
- Personal Record (PR) detection and 1RM progression charts.
- Custom workout program templates and multi-week split scheduling.

---

## 2. Viva Questions & Answers (Easy English)

**Q1: Why did you choose React Native with Expo instead of building two separate apps for Web and Android?**
**A:** Expo with `react-native-web` lets us maintain one shared TypeScript codebase for both Android (via Expo Go) and web browsers. This avoids duplicating business logic, validation, and API integration.

**Q2: How do you protect user passwords in the database?**
**A:** Passwords are never saved in plain text. Before storing a user in SQLite, the backend hashes the password using `bcryptjs` with salt rounds, and compares hashes during login.

**Q3: What is the difference between an Access Token and a Refresh Token?**
**A:** An Access Token is short-lived (15 minutes) and sent in the `Authorization: Bearer` header for API requests. A Refresh Token lasts longer (7 days), is stored securely, and is used to get a fresh Access Token without asking the user to log in again.

**Q4: Why did you use Yup together with React Hook Form?**
**A:** React Hook Form manages form state efficiently without unnecessary re-renders, while Yup defines clean validation rules (like valid email format and password confirmation) in one schema.

**Q5: How does the Android app connect to your local backend server?**
**A:** In `localhost`, an Android device refers to itself, not the developer's computer. So we configure `EXPO_PUBLIC_API_URL` to use `10.0.2.2:5000` on the Android Emulator or the computer's LAN Wi-Fi IP address on a physical phone running Expo Go.

**Q6: How did you structure the database for workouts?**
**A:** We normalized the workout data into three linked tables: `workouts` (session title and date), `workout_exercises` (which exercises were performed), and `workout_sets` (reps and weight for each set), connected by foreign keys with `ON DELETE CASCADE`.

**Q7: What happens if the backend server is offline during a demo?**
**A:** The app includes a clearly labelled **Offline Demo Mode** using local sample exercises and device storage (`AsyncStorage` / `localStorage`) so features can still be demonstrated without pretending local data comes from the live server.
