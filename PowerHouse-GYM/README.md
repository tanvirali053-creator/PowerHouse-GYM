# PowerHouse GYM

**PowerHouse GYM** is a cross-platform gym and workout tracking application designed for both **Web browsers (Chrome / Edge)** and **Android mobile devices (Expo Go)**, backed by a **Node.js + Express + SQLite** REST API.

---

## Key Features

- **Authentication & Persistent Sessions**: Welcome screen, user registration, sign-in, password visibility toggles, bcrypt password hashing, JWT access tokens + rotating refresh tokens, and logout.
- **Home Dashboard**: Personalized greeting, total workouts, weekly goal progress, total training volume, 7-day volume bar summary, recent workout activity, and quick muscle-group navigation.
- **Exercise Library & Details**: Categorized exercises across **Chest, Back, Shoulders, Arms, Legs, and Abs**, instant search & muscle filtering, target muscle breakdowns, step-by-step instructions, and recommended sets/reps.
- **Workout Tracker**: Live session builder to add exercises, manage sets, log repetitions and weights, edit existing sessions, and save workouts to SQLite.
- **Workout History**: Chronological session list, weekly activity totals, expandable set-by-set breakdowns, and workout editing/deletion.
- **Profile & Settings**: Update display name, weekly workout goal, weight unit (`kg` / `lbs`), password, and profile picture from the device gallery (`expo-image-picker` / browser file picker).
- **Offline Demo Mode**: Clearly labelled local preview mode using `AsyncStorage` / `localStorage` and sample exercises when the backend server is unavailable.

---

## Technologies Used

- **Cross-Platform Client (`mobile/`)**: React Native, Expo, TypeScript, React Navigation, React Hook Form, Yup, Axios, AsyncStorage, Expo SecureStore, Expo Image Picker, React Native Web.
- **Backend (`backend/`)**: Node.js, Express.js, SQLite (`node:sqlite`), JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `cors`.

---

## Folder Structure

```text
PowerHouse-GYM/
  backend/
    src/
      config/database.ts
      middleware/authMiddleware.ts
      server.ts
    package.json
    tsconfig.json
  mobile/
    src/
      config/api.ts
      contexts/AuthContext.tsx
      data/exercises.ts
      navigation/AppNavigator.tsx
      screens/
        AuthScreens.tsx
        MainScreens.tsx
      services/
        apiClient.ts
        tokenStorage.ts
      types/index.ts
    App.tsx
    app.json
    index.ts
    package.json
    tsconfig.json
  .env.example
  .gitignore
  PRESENTATION_AND_VIVA.md
  README.md
```

---

## Installation & Running Instructions

### 1. Start the Backend Server (Port 5000)

```bash
cd PowerHouse-GYM/backend
npm install
npm run dev
```

The backend binds to `0.0.0.0:5000` and automatically initializes `backend/database/powerhouse.sqlite` with all tables and sample exercises.

### 2. Run on Web Browser (Chrome / Edge)

```bash
cd PowerHouse-GYM/mobile
npm install
npx expo install react-dom react-native-web @expo/metro-runtime
npx expo start --web
```

### 3. Run on Android via Expo Go

```bash
cd PowerHouse-GYM/mobile
npx expo start
```

- **Same Wi-Fi (LAN)**: Scan the terminal QR code using the **Expo Go** app on Android.
- **Different Networks (Tunnel)**: Run `npx expo start --tunnel` if your phone and laptop cannot communicate directly over LAN.

### 4. API Base URL Configuration (`EXPO_PUBLIC_API_URL`)

Create `PowerHouse-GYM/mobile/.env` when overriding the default server address:

- **Web Browser**: `EXPO_PUBLIC_API_URL=http://localhost:5000/api`
- **Android Emulator**: `EXPO_PUBLIC_API_URL=http://10.0.2.2:5000/api`
- **Physical Android Phone (LAN)**: `EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_LAN_IP:5000/api`

Never store JWT signing secrets or private keys in `EXPO_PUBLIC_*` variables.

---

## Screenshots (Placeholders)

- `docs/screenshots/web-dashboard.png` — Desktop Web Dashboard
- `docs/screenshots/web-exercises.png` — Web Exercise Library & Details
- `docs/screenshots/android-login.png` — Android Expo Go Authentication Screen
- `docs/screenshots/android-tracker.png` — Android Expo Go Workout Tracker

---

## Uploading to Your GitHub Repository

```bash
cd PowerHouse-GYM
git init
git add .
git commit -m "Initial PowerHouse GYM cross-platform application"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/PowerHouse-GYM.git
git push -u origin main
```
