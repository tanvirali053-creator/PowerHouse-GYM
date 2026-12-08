# 💪 PowerHouse GYM

### Smart Gym & Workout Tracking Application

PowerHouse GYM is a modern gym and workout tracking application designed to help users manage their fitness activities, explore exercises, record workouts, and monitor their workout history.

The application provides a user-friendly interface with a modern dark theme and red accents. It includes user authentication, profile management, an exercise library, and workout tracking features.

## ✨ Features

- **User Authentication:** User registration, login, logout, and secure authentication using JWT.
- **Dashboard:** View workout summaries, fitness activity, and recent workout information.
- **Exercise Library:** Browse exercises organized by muscle groups, including Chest, Back, Shoulders, Arms, Legs, and Abs.
- **Workout Tracking:** Create workout sessions and record exercises, sets, repetitions, and weights.
- **Workout History:** View previous workout sessions and manage saved workout records.
- **Profile Management:** View and update personal profile information and profile picture.
- **Settings:** Manage application and account settings.
- **Data Persistence:** Store user and workout information using a SQLite database.
- **Token Refreshing:** Maintain authenticated sessions using access and refresh tokens.
- **Responsive Design:** Modern interface designed for different screen sizes.
- **Offline Demo:** Explore demo functionality without connecting to a registered account.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React | User interface development |
| TypeScript | Type-safe development |
| Vite | Development server and build tool |
| Tailwind CSS | Styling and responsive design |
| Node.js | Backend runtime |
| Express.js | Backend API |
| SQLite | Database management |
| Axios | API communication |
| JWT | Authentication |
| bcryptjs | Password hashing |
| React Hook Form | Form handling |
| Yup | Form validation |
| Lucide React | Icons |

## 📂 Project Structure

```text
PowerHouse-GYM/
│
├── src/
│   ├── components/
│   ├── contexts/
│   ├── hooks/
│   ├── services/
│   ├── types/
│   ├── utils/
│   └── App.tsx
│
├── server/
│   ├── auth.ts
│   └── db.ts
│
├── server.ts
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── .env.example
├── .gitignore
└── README.md
```

## ⚙️ Installation

### 1. Clone the Repository

```bash
git clone https://github.com/tanvirali053-creator/PowerHouse-GYM.git
```

### 2. Open the Project

```bash
cd PowerHouse-GYM
```

### 3. Install Dependencies

Using Bun:

```bash
bun install
```

### 4. Configure Environment Variables

Create a `.env` file using the provided `.env.example` file.

Add the required configuration values before starting the application.

### 5. Start the Application

```bash
bun run dev
```

Open the local URL displayed in your terminal to access PowerHouse GYM.

## 📖 Usage

1. Register a new account or log in.
2. Explore the dashboard.
3. Browse exercises by muscle group.
4. Start a workout session.
5. Add exercises, sets, repetitions, and weights.
6. Save your workout and view it in workout history.
7. Manage your profile and application settings.

## 🔐 Security

- Passwords are hashed using bcryptjs.
- JWT is used for authentication.
- Protected API routes require authentication.
- Environment variables are used for configuration.

## 🎯 Project Objective

The main objective of PowerHouse GYM is to provide a simple and organized digital platform for gym users to manage exercises and track workout progress.

This project was developed as an academic learning project to improve practical skills in frontend development, backend integration, database management, authentication, and full-stack application development.

## 📸 Screenshots

Add screenshots of your application here.

- Dashboard
- Exercise Library
- Workout Tracker
- Workout History
- User Profile

## 👨‍💻 Developer

**Project Name:** PowerHouse GYM  
**Project Type:** University Academic Project  
**Repository:** https://github.com/tanvirali053-creator/PowerHouse-GYM

---

**PowerHouse GYM — Train Hard. Stay Strong.** 💪
