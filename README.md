# Exam Management System

A Full-Stack web application for managing online exams, built with **React + Vite** (frontend), **Node.js + Express** (backend), and **PostgreSQL on Render** (database).

---

## 1. Project Title

**Exam Management System** — a Full-Stack platform where teachers create courses and exams, and students join courses, register for exams, take them, and view their published grades.

## 2. Short Description

The system serves two roles — **teacher** and **student**:

- A **teacher** registers, logs in, creates courses, creates exams (with questions) for those courses, manages exam status, reviews registered students and submissions, and publishes grades.
- A **student** registers, logs in, browses and joins courses, registers for open exams, takes an exam with a timer, and views grades once the teacher publishes them.

Exams are **graded on the server** (the client score is never trusted), duplicate submissions are prevented, and the app works from an **empty database** using real UI registration and course creation — no seed data is required for normal use.

## 3. Technologies Used

| Layer | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Node.js, Express (ES Modules) |
| Database | PostgreSQL (hosted on Render) |
| DB driver | `pg` (connection pool) |
| Auth | JSON Web Tokens (`jsonwebtoken`) + password hashing (`bcryptjs`) |
| Config | `dotenv` (environment variables) |
| HTTP | Browser `fetch` via a client-side service layer |
| Tooling | ESLint, Vitest + React Testing Library |

## 4. Main Features

**Teacher**
- Register / login (real accounts, JWT-protected actions)
- Create courses from the UI
- Create exams (with multiple-choice / true-false questions) for a course
- Manage exams (edit, delete, duplicate, filter by course / status / search)
- View students registered for an exam
- View student submissions (with answers)
- Publish / unpublish results
- Dashboard analytics (totals, drafts, open, completed, submissions, average score)
- Per-course statistics

**Student**
- Register / login
- Browse all courses ("Find & Join Courses") and join them
- View available exams (filter by course / status / search)
- Register for an open exam
- Take an exam with a countdown **timer**
- **Auto-submit** when time runs out
- **Duplicate-submission prevention** (client guard + server 409)
- View grades **after** the teacher publishes them
- Dashboard analytics (enrolled courses, available / registered / completed exams, published grades, average grade)

## 5. Project Structure

```
web_project_shor_2/
├── client/                     # React + Vite frontend
│   └── src/
│       ├── pages/              # One component per screen (Login, dashboards, exams, ...)
│       ├── services/           # API layer (fetch wrappers) + storage/config helpers
│       ├── models/             # Simple data classes (Exam, Course, Question, ...)
│       ├── data/               # Legacy mock data (not used in normal flow)
│       └── styles/             # App.css (theme + components), index.css (reset)
├── server/                     # Node.js + Express backend
│   └── src/
│       ├── index.js            # Express app + all routes (exams, courses, registrations, results)
│       ├── routes/             # auth.routes.js (register/login)
│       ├── middleware/         # auth.middleware.js (requireAuth, requireRole)
│       └── db/                 # connect.js, schema.sql, seed.js, test-db.js, migrate-published.js
├── docs/diagrams/diagrams.md   # Project diagrams
├── docker-compose.yml          # Optional local Postgres + server + client
└── README.md
```

**Frontend ↔ Backend communication:** the client never touches the database directly. Screens call functions in `client/src/services/*`, which use `fetch` to reach the REST API at `http://localhost:3001/api/...`. The server responds with JSON, which React renders. Protected routes receive the JWT via an `Authorization: Bearer <token>` header.

## 6. Database Design / Tables

Defined in `server/src/db/schema.sql`. Seven tables:

| Table | Purpose |
|---|---|
| `teachers` | Teacher accounts (`id, name, email (unique), password, created_at`) |
| `students` | Student accounts (same shape). Teachers and students are stored separately |
| `courses` | Courses (`id, title, description, teacher_id → teachers`) |
| `student_courses` | Many-to-many link between students and courses (`UNIQUE(student_id, course_id)`) |
| `exams` | Exams (`id, title, course_id, teacher_id, date, duration, location, description, status, max_students, questions JSONB`) |
| `registrations` | A student's registration to an exam (`UNIQUE(student_id, exam_id)`) |
| `results` | Submissions & grades (`student_id, exam_id, score, total_questions, feedback, answers JSONB, published, completed_at`) |

**Relationships:** teacher 1—∞ courses; course 1—∞ exams; student ∞—∞ courses (via `student_courses`); student ∞—∞ exams (via `registrations`); each result belongs to one student and one exam.

**JSONB usage:** exam **questions** are stored in `exams.questions` (each item: `id, text, options, correctAnswerIndex, type`), and a student's chosen **answers** are stored in `results.answers`. This avoids separate tables for questions/answers.

## 7. Environment Variables

The backend reads configuration from `server/.env` (via `dotenv`). **Never commit real secrets.** Create the file locally:

```env
# server/.env (example — replace with your own values)
PORT=3001
DATABASE_URL=your_render_postgresql_url
DB_SSL=true
JWT_SECRET=your_secret_key
```

- `PORT` — port the Express server listens on (default 3001).
- `DATABASE_URL` — full PostgreSQL connection string (e.g. a Render Postgres URL).
- `DB_SSL` — set to `true` for hosted providers like Render that require SSL.
- `JWT_SECRET` — secret used to sign/verify JWTs. Use a long random value.

**Client API config:** the frontend points to the backend in `client/src/services/apiConfig.js`. By default it uses `http://localhost:3001` and prefixes routes with `/api`, so requests go to `http://localhost:3001/api`. To override (e.g. a deployed backend), set `VITE_API_BASE_URL` in a client env file.

## 8. How to Run the Project Locally

**Prerequisites:** Node.js (18+) and access to a PostgreSQL database (Render or local).

### Database setup
1. Provision a PostgreSQL database (e.g. on Render) and copy its connection string into `server/.env` as `DATABASE_URL`.
2. If the database is empty, create the tables by running `server/src/db/schema.sql` against it (e.g. via a client such as DBeaver/psql, or your provider's SQL console).
3. That's it — **no seed data is required**. Accounts and courses are created through the UI.

### Server (backend)
```bash
cd server
npm install
npm run dev        # starts Express on http://localhost:3001 (node src/index.js)
```
Useful checks: `npm run test-db` verifies the DB connection; `npm run seed` (optional) loads demo data.

### Client (frontend)
```bash
cd client
npm install
npm run dev        # starts Vite dev server (printed URL, usually http://localhost:5173)
```
Open the printed URL in your browser. Ensure the backend is running first so API calls succeed.

> **Optional (Docker):** a `docker-compose.yml` is provided that can spin up a local Postgres + server + client together. The steps above (Render + separate server/client) are the primary supported flow.

## 9. How to Use the System / Demo Flow

From a completely empty database:

1. **Register a teacher** → log in.
2. **Create a course** (Teacher Dashboard → **+ Create Course**).
3. **Create an exam** for that course (Manage Exams → **+ Create New Exam**), add questions, set status to **Registration Open**.
4. **Register a student** (Register tab) → log in.
5. **Join the course** ("Find & Join Courses" → **Join Course**).
6. **Register for the exam** (My Exams → **Register**) → **Begin Exam**.
7. **Take & submit** the exam (a timer counts down and auto-submits at 0; a second submission is blocked).
8. Back as the **teacher**, open **View Submissions** and **Publish** the result.
9. Back as the **student**, open **My Grades** to see the published score.

### API Overview (all under `/api`)

| Method | Endpoint | Role | Purpose |
|---|---|---|---|
| POST | `/auth/register`, `/auth/login` | both | Create account / log in (returns JWT + user) |
| GET / POST | `/courses` | both / teacher | List all courses / create a course |
| POST | `/courses/join` | student | Join a course |
| GET | `/exams`, `/exams/:id` | both | List / get exams (answers hidden from students) |
| POST / PUT / DELETE | `/exams`, `/exams/:id` | teacher | Create / update / delete an exam |
| GET | `/exams/:examId/registered-students` | teacher | Registered students for an exam |
| GET / POST | `/registrations...` | student | List registrations / register for an exam |
| GET | `/results?studentId=` / `?teacherId=` | both | Results (unpublished grades hidden from students) |
| GET | `/results/exam/:examId` | teacher | Submissions for an exam (with answers) |
| POST | `/results` | student | Submit exam (graded on the server) |
| PATCH | `/results/:id` | teacher | Publish / unpublish a result |

Auth routes live in `server/src/routes/auth.routes.js`; all other routes are defined in `server/src/index.js`.

## 10. Notes About Seed Data

- **Seed is optional.** The normal flow works entirely from an **empty database** using UI registration and course creation.
- `server/src/db/seed.js` exists only for **development/testing** convenience (it inserts demo teachers, students, courses, and one exam). Run it with `npm run seed` from the `server` folder if you want sample data.
- For real usage, just create the tables (`schema.sql`) and start registering users through the app.

## 11. Security Notes

- **`.env` is not committed** — secrets (`DATABASE_URL`, `JWT_SECRET`) live only in `server/.env`, which is git-ignored.
- **Passwords are hashed with bcrypt** (`bcryptjs`) — plaintext passwords are never stored; login compares against the hash.
- **JWT protects sensitive requests** — after login the server issues a signed token; protected routes require it via `Authorization: Bearer <token>` and enforce roles (`requireAuth`, `requireRole`).
- **Server-side grading & ownership checks** — exams are graded on the server (client score ignored), students never receive the correct answers, and teachers can only modify their own exams/results.

## 12. Diagrams

Project diagrams (architecture / flows / ERD) are in **`docs/diagrams/diagrams.md`**.

## 13. Future Improvements

- **Microservices** — split the backend into independent services (auth, exams, results) as the system grows.
- **Admin panel** — a super-user role to manage teachers, students, and courses.
- **Email notifications** — notify students when they register, when an exam opens, or when a grade is published.
- **Advanced course management** — edit/delete courses from the UI (currently only create exists).
- **Deployment automation** — CI/CD pipeline for building and deploying both apps.

## 14. Known Notes / Limitations

- Sessions are stored in **`sessionStorage`**, so closing the browser ends the session.
- The `results` table has no unique constraint; **duplicate-submission prevention is enforced at the application level** (server 409 + client guard).
- **Course editing/deletion** is not available in the UI yet (create only).
- Some **legacy mock files** (`client/src/data/mockData.js`, `MockApiService.js`) remain from an earlier version and are not part of the normal flow.
- Teachers and students are stored in **separate tables**, so an email may exist independently in each.
