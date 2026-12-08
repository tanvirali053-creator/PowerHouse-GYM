# 💪 PowerHouse GYM

### Smart Gym & Workout Tracking Application

PowerHouse GYM is a modern gym and workout tracking application designed to help users manage their fitness activities, explore exercises, record workouts, and monitor their workout history.

# PowerHouse GYM

## Overview

**PowerHouse GYM** is a cross-platform gym and workout tracking application designed for both **Web browsers (Chrome / Edge)** and **Android mobile devices (Expo Go)**. Built with **TypeScript**, **React / React Native (Expo)**, **Node.js**, **Express.js**, and **SQLite**, it provides a unified platform for viewing guided exercises, logging workouts, managing athlete profiles, and syncing training history across devices.

---

## Features

- **Authentication & Token Refreshing:** Secure registration, sign-in, password visibility toggle, `bcryptjs` password hashing, JWT access tokens, and rotating refresh tokens.
- **Home Dashboard:** Personalized greeting, total workouts, weekly goal progress, 7-day training volume summary, and recent workout activity.
- **Exercise Library & Details:** Categorized exercises across **Chest, Back, Shoulders, Arms, Legs, and Abs** with target muscles, step-by-step instructions, recommended sets/reps, search, and muscle-group filtering.
- **Workout Tracking & History:** Live workout session builder (sets, repetitions, weights), session editing/deletion, and weekly activity summaries.
- **Profile Management & Image Picker:** Update full name, weekly goal, weight unit (`kg` / `lbs`), password, and select profile pictures from your device gallery.
- **Offline Demo Mode:** Clearly labelled local preview mode using `localStorage` / `AsyncStorage` when the backend server is unavailable.

---

## Installation

1. **Clone the repository:**

   ```bash
   git clone https://github.com/YOUR_USERNAME/PowerHouse-GYM.git
   cd PowerHouse-GYM
   ```

2. **Option A — Run the Full-Stack Web App (Port 3000):**

   ```bash
   npm install
   npm run dev
   ```

   Open `http://localhost:3000` in Chrome or Edge.

3. **Option B — Run Standalone Expo Mobile + Backend (`PowerHouse-GYM/`):**

   **Start the Backend Server (Port 5000):**
   ```bash
   cd PowerHouse-GYM/backend
   npm install
   npm run dev
   ```

   **Start Expo Web or Android Expo Go:**
   ```bash
   cd PowerHouse-GYM/mobile
   npm install
   npx expo start --web   # Web browser
   npx expo start         # Scan QR code with Android Expo Go
   ```

   For physical Android devices on the same Wi-Fi, set `EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_LAN_IP:5000/api` in `PowerHouse-GYM/mobile/.env` (or `http://10.0.2.2:5000/api` for Android Emulator).

---

## Usage

- **Viewing Exercises:** Browse 18 guided movements across Chest, Back, Shoulders, Arms, Legs, and Abs, search by name or equipment, and open exercise details for step-by-step form instructions.
- **Logging Workouts:** Start a live workout session, add exercises, record sets, repetitions, and weights, and save directly to the SQLite database.
- **Workout History:** Inspect past training sessions, expand set-by-set breakdowns, and edit or delete completed workouts.
- **Profile Management:** Update your display name, weekly workout goal, weight unit (`kg` / `lbs`), password, and profile picture from your device gallery.
- **Offline Demo Mode:** Test the full interface locally with sample workouts when the backend server is offline.

---

## Technologies Used

- **React & React Native with Expo:** Cross-platform UI for Web browsers and Android Expo Go from a shared TypeScript architecture.
- **TypeScript:** Static type safety across frontend components, navigation, and backend APIs.
- **React Navigation:** Stack and bottom-tab navigation with web linking support.
- **React Hook Form & Yup:** Schema-based form state management and validation.
- **Axios:** Promise-based HTTP client with automatic JWT refresh token interceptors.
- **AsyncStorage & Expo SecureStore:** Persistent local storage and encrypted native token storage on Android.
- **Expo Image Picker:** Native gallery access for selecting profile photos.
- **Node.js, Express.js & SQLite:** REST API server with `bcryptjs` password hashing and JWT authentication.

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Create a new user account (`bcryptjs` password hash) |
| `POST` | `/api/auth/login` | Authenticate user and issue JWT access + refresh tokens |
| `POST` | `/api/auth/refresh` | Rotate refresh token and issue a fresh access token |
| `POST` | `/api/auth/logout` | Revoke active refresh token and end session |
| `GET` | `/api/profile` | Fetch authenticated user profile |
| `PUT` | `/api/profile` | Update name, avatar, unit preference, weekly goal, or password |
| `GET` | `/api/exercises` | List exercises with optional muscle-group and search filters |
| `GET` | `/api/workouts` | Retrieve workout history with exercises and sets |
| `POST` | `/api/workouts` | Save a new workout session |
| `PUT` | `/api/workouts/:id` | Update an existing workout session |
| `DELETE` | `/api/workouts/:id` | Delete a workout session |

---

## Project Structure

```text
├── src/                        # Live full-stack Web application (Vite + React + Tailwind)
│   ├── components/             # Reusable screens and UI components
│   ├── contexts/               # AuthContext and GymDataContext
│   ├── services/               # Axios client with JWT refresh interceptor
│   ├── data/                   # Offline demo sample data
│   └── types/                  # Shared TypeScript interfaces
├── server/                     # SQLite database initialization & JWT auth helpers
├── server.ts                   # Express + Vite full-stack server (Port 3000)
├── PowerHouse-GYM/             # Standalone GitHub-ready Expo + Express package
│   ├── backend/                # Standalone Express + SQLite REST API (Port 5000)
│   ├── mobile/                 # Universal Expo (Android Expo Go + Expo Web) app
│   ├── README.md               # Standalone setup guide
│   ├── PRESENTATION_AND_VIVA.md
│   └── CLIENT_PITCH_PRESENTATION.md
├── .env.example
└── package.json
```

---

## Screenshots

- `docs/screenshots/web-dashboard.png` — Desktop Web Dashboard
- `docs/screenshots/web-exercises.png` — Web Exercise Library & Details
- `docs/screenshots/android-login.png` — Android Expo Go Authentication Screen
- `docs/screenshots/android-tracker.png` — Android Expo Go Workout Tracker

---

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/new-feature`)
3. Commit your changes (`git commit -m "Add new feature"`)
4. Push to the branch (`git push origin feature/new-feature`)
5. Open a Pull Request


## 👨‍💻 Developer

**Project Name:** PowerHouse GYM  
**Project Type:** University Academic Project  
**Repository:** https://github.com/tanvirali053-creator/PowerHouse-GYM

---

**PowerHouse GYM — Train Hard. Stay Strong.** 💪
