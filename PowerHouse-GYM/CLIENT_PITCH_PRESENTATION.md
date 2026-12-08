# PowerHouse GYM — 5-Slide Client Pitching Presentation

---

## Slide 1: Client Acquisition
**Title:** Finding & Approaching PowerHouse GYM

- **How We Found the Client:** We identified **PowerHouse GYM**, a growing local strength and fitness studio, while researching businesses in our community still relying on manual paperwork and disconnected tools.
- **Initial Approach:**
  - Visited the gym in person as a university software team and spoke directly with the gym owner/head trainer.
  - Observed how trainers and members tracked workouts on paper notebooks and chat apps.
  - Scheduled a 15-minute discovery meeting with a simple interactive UI preview showing how a branded PowerHouse GYM app would look on Android and Web.
- **Outcome:** The client agreed to work with our team to build a practical, custom-branded MVP tailored to their members.

---

## Slide 2: Client Needs & Pain Points
**Title:** Challenges Faced by the Gym & Its Members

- **No Centralized Exercise Guide:** New members frequently asked trainers for proper form cues, target muscles, and recommended sets/reps.
- **Lost Workout Progress:** Members logged weights and reps in paper logs or phone notes, making it difficult to track weekly progress and overload.
- **Cross-Device Access Gap:** Trainers wanted a web dashboard on laptops/tablets, while members needed a fast mobile interface on Android phones.
- **Account & Profile Security:** Needed secure user accounts, personal workout history, and customizable units (`kg` / `lbs`) without complex setup.

---

## Slide 3: Proposed Solution
**Title:** PowerHouse GYM Cross-Platform Application

- **One Branded Platform (Web + Android):** Built a dark-themed **PowerHouse GYM** application running seamlessly on web browsers and Android (Expo Go) backed by a Node.js + Express + SQLite REST API.
- **Categorized Exercise Library:** 18+ guided exercises across **Chest, Back, Shoulders, Arms, Legs, and Abs** with target muscles, instructions, and search/filtering.
- **Live Workout Tracker & History:** Members log sets, reps, and weights in real time, edit/delete sessions, and view 7-day volume analytics on the dashboard.
- **Secure Auth & Offline Demo Mode:** `bcryptjs` password hashing, JWT access + refresh tokens, profile photo upload, and an offline demo mode for uninterrupted gym floor use.

---

## Slide 4: Team Roles & Responsibilities
**Title:** Division of Work Across Group Members

*(Adjust member names before presenting tomorrow)*

- **Member 1 — Project Lead & UI/UX Designer:** Client communication, requirements gathering, dark gym theme design system, and responsive layout across mobile & desktop.
- **Member 2 — Frontend & Mobile Developer:** React / React Native (Expo) screens, navigation, React Hook Form + Yup validation, and Image Picker integration.
- **Member 3 — Backend & Database Engineer:** Express.js REST API, SQLite relational schema (`users`, `exercises`, `workouts`, `workout_sets`), and JWT + bcrypt authentication.
- **Member 4 — QA Tester & Documentation Lead:** End-to-end API and UI testing, bug fixing, GitHub repository setup, and user/presentation documentation.

---

## Slide 5: Payment & Pricing Discussion
**Title:** Commercial Agreement & Milestone Structure

- **Discovery & Value-First Proposal:** After confirming all requirements in Slide 2, we presented a transparent, student-friendly fixed project package with clear deliverables instead of open-ended hourly billing.
- **Agreed Payment Structure (Milestone-Based):**
  - **30% Advance (Kickoff):** Paid upon approving UI wireframes and project scope.
  - **40% Mid-Project (Beta Delivery):** Paid upon demonstrating working authentication, exercise library, and workout logging connected to SQLite.
  - **30% Final Handover:** Paid upon final testing, deployment handover, and source-code/admin walkthrough.
- **Post-Launch Support:** Included 30 days of free bug-fix support, with optional monthly maintenance/hosting discussed as a separate future retainer if the gym expands.
