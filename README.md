# Exam Management System

A Full-Stack web application for managing online exams, built with **React + Vite** on the frontend, **Node.js + Express** on the backend, and **PostgreSQL on Render** as the database.

---

## Project Links

* GitHub Repository: `https://github.com/Naseemsrour506/web_project_shor_1`
* Frontend Deploy: Not publicly deployed
* Backend Deploy: Not publicly deployed
* Database: PostgreSQL hosted on Render

> The project is designed to run locally with a remote PostgreSQL database on Render.
> Public frontend/backend deployment is not required for this final version.

---

## 1. Project Title

**Exam Management System** — a Full-Stack platform where teachers create courses and exams, and students join courses, register for exams, take them, and view their published grades.

---

## 2. Short Description

The system serves two main roles: **teacher** and **student**.

A **teacher** can register, log in, create courses, create exams with questions, manage exam status, review registered students and submissions, and publish grades.

A **student** can register, log in, browse and join courses, register for open exams, take an exam with a timer, submit answers, and view grades after the teacher publishes them.

Important system rules:

* Exams are graded on the **server side**.
* The client score is never trusted.
* Duplicate exam submissions are prevented.
* The system works from an empty database using real UI registration and course creation.
* Seed data is optional and used only for development/testing.

---

## 3. Technologies Used

| Layer              | Technology                                   |
| ------------------ | -------------------------------------------- |
| Frontend           | React, Vite                                  |
| Backend            | Node.js, Express                             |
| Database           | PostgreSQL hosted on Render                  |
| DB Driver          | `pg` connection pool                         |
| Authentication     | JWT using `jsonwebtoken`                     |
| Password Security  | `bcryptjs`                                   |
| Configuration      | `dotenv`                                     |
| HTTP Communication | Browser `fetch` through client-side services |
| Tooling            | ESLint, Vitest / React Testing Library setup |

---

## 4. Main Features

### Teacher Features

* Register and login with real accounts.
* JWT-protected teacher actions.
* Create courses from the UI.
* Create exams for a course.
* Add multiple-choice and true/false questions.
* Manage exams.
* Edit, delete, duplicate, filter and search exams.
* Change exam status.
* Open exams for registration.
* View students registered for an exam.
* View student submissions and answers.
* Publish and unpublish results.
* Dashboard analytics.
* Per-course statistics.

### Student Features

* Register and login.
* Browse all courses.
* Join courses.
* View available exams.
* Filter exams by course, status, and search text.
* Register for open exams.
* Take an exam with a countdown timer.
* Auto-submit when time runs out.
* Duplicate-submission prevention using both client guard and server `409 Conflict`.
* View grades only after the teacher publishes them.
* Student dashboard analytics.

---

## 5. Project Structure

```text
web_project_shor_2/
├── client/                     # React + Vite frontend
│   └── src/
│       ├── pages/              # Main screens: Login, dashboards, exams, grades, etc.
│       ├── services/           # API layer: fetch wrappers and storage/config helpers
│       ├── models/             # Simple data classes/models
│       ├── data/               # Legacy mock data from earlier development
│       └── styles/             # App.css and index.css
│
├── server/                     # Node.js + Express backend
│   └── src/
│       ├── index.js            # Main Express app and most API routes
│       ├── routes/             # auth.routes.js for register/login
│       ├── middleware/         # auth.middleware.js: requireAuth, requireRole
│       └── db/                 # connect.js, schema.sql, seed.js, test-db.js
│
├── docs/
│   └── diagrams/
│       └── diagrams.md         # Architecture, ERD, UML and sequence diagrams
│
├── docker-compose.yml          # Optional local setup
└── README.md
```

---

## 6. General System Architecture

The project is built using a full-stack client-server-database architecture.

The main layers are:

1. **Client** — React + Vite application running in the browser.
2. **Services** — client-side service files that send HTTP requests to the backend.
3. **Server** — Node.js + Express REST API server.
4. **Database** — PostgreSQL database hosted on Render.

The client never connects directly to the database.

The general data flow is:

```text
User Action
→ React Page / Component
→ Client Service File
→ fetch HTTP Request
→ Express API Route
→ PostgreSQL Query
→ JSON Response
→ React State Update
→ UI Update
```

For protected requests, the client sends the JWT token in the request header:

```text
Authorization: Bearer <token>
```

The backend validates the token, checks the user role, performs the required logic, communicates with PostgreSQL, and returns a JSON response.

---

## 7. Client Architecture

The frontend is built with **React + Vite**.

The client is responsible for:

* Displaying the UI.
* Handling user interactions.
* Managing the current user state.
* Calling service functions.
* Rendering server responses.
* Storing the current session in `sessionStorage`.

Main client folders:

| Folder / File | Purpose                                               |
| ------------- | ----------------------------------------------------- |
| `main.jsx`    | React entry point                                     |
| `App.jsx`     | Main application component, navigation and user state |
| `pages/`      | Main screens of the system                            |
| `services/`   | API communication layer                               |
| `models/`     | Simple data classes and models                        |
| `styles/`     | CSS styling                                           |
| `data/`       | Legacy mock data from earlier versions                |

### Client Service Layer

The service layer separates UI logic from API communication.

Instead of writing raw `fetch` requests inside every page, pages call functions from service files.

Examples:

| Service               | Responsibility                                    |
| --------------------- | ------------------------------------------------- |
| `AuthService`         | Register, login, logout, session handling         |
| `ExamService`         | Get, create, update and delete exams              |
| `CourseService`       | Get courses, create courses, join courses         |
| `RegistrationService` | Register students for exams and get registrations |
| `ResultService`       | Submit exams, get results, publish results        |
| `apiConfig.js`        | Stores backend API base URL configuration         |

This makes the React code cleaner and easier to understand.

---

## 8. Server Architecture

The backend is built with **Node.js + Express**.

The server is responsible for:

* Exposing REST API endpoints.
* Validating requests.
* Authenticating users.
* Checking user roles.
* Running business logic.
* Communicating with PostgreSQL.
* Returning JSON responses to the client.

Main server files:

| File / Folder                              | Purpose                                       |
| ------------------------------------------ | --------------------------------------------- |
| `server/src/index.js`                      | Main Express server and most API endpoints    |
| `server/src/routes/auth.routes.js`         | Authentication routes: register and login     |
| `server/src/middleware/auth.middleware.js` | JWT and role validation middleware            |
| `server/src/db/connect.js`                 | PostgreSQL connection pool                    |
| `server/src/db/schema.sql`                 | Database table definitions                    |
| `server/src/db/test-db.js`                 | Database connection test                      |
| `server/src/db/seed.js`                    | Optional development seed data                |
| `server/src/db/migrate-published.js`       | Helper/migration related to result publishing |

The backend is route-based.
It is not a classical MVC structure with separate controllers and models for every entity, but it still has a clear separation between:

* API routes.
* Authentication middleware.
* Database connection.
* SQL logic.
* Client service layer.

---

## 9. Database Design / Tables

The database schema is defined in:

```text
server/src/db/schema.sql
```

The system uses seven main tables:

| Table             | Purpose                                                           |
| ----------------- | ----------------------------------------------------------------- |
| `teachers`        | Teacher accounts: `id`, `name`, `email`, `password`, `created_at` |
| `students`        | Student accounts with the same account structure                  |
| `courses`         | Courses created by teachers                                       |
| `student_courses` | Many-to-many relation between students and courses                |
| `exams`           | Exams created by teachers                                         |
| `registrations`   | Student registrations for exams                                   |
| `results`         | Student submissions, answers, grades and publication status       |

### Main Relationships

* One teacher can create many courses.
* One teacher can create many exams.
* One course can contain many exams.
* One student can join many courses.
* One course can have many students.
* One student can register for many exams.
* One exam can have many registered students.
* One student can submit many results.
* One exam can have many results.

### JSONB Usage

The project uses PostgreSQL `JSONB` fields for flexible data.

The `exams.questions` field stores the exam questions.

Example question object:

```json
{
  "id": "q1",
  "type": "multiple_choice",
  "text": "What is React?",
  "options": ["Library", "Database", "Operating System", "Browser"],
  "correctAnswerIndex": 0
}
```

The `results.answers` field stores the student's submitted answers.

Example answer object:

```json
{
  "questionId": "q1",
  "selectedAnswerIndex": 0
}
```

`JSONB` is useful here because different question types can have different structures.

---

## 10. Environment Variables

The backend reads configuration from:

```text
server/.env
```

Example:

```env
PORT=3001
DATABASE_URL=your_render_postgresql_url
DB_SSL=true
JWT_SECRET=your_secret_key
```

Explanation:

| Variable       | Purpose                                                 |
| -------------- | ------------------------------------------------------- |
| `PORT`         | Express server port                                     |
| `DATABASE_URL` | PostgreSQL connection string                            |
| `DB_SSL`       | Enables SSL for hosted PostgreSQL providers like Render |
| `JWT_SECRET`   | Secret key used to sign and verify JWT tokens           |

The `.env` file must not be committed to Git because it contains sensitive values.

### Client API Configuration

The frontend API configuration is located in:

```text
client/src/services/apiConfig.js
```

By default, the frontend sends requests to:

```text
http://localhost:3001/api
```

For a deployed backend, this can be changed using:

```text
VITE_API_BASE_URL
```

---

## 11. How to Run the Project Locally

### Prerequisites

* Node.js 18+
* Access to a PostgreSQL database
* Render PostgreSQL URL or local PostgreSQL database

---

### Database Setup

1. Create a PostgreSQL database, for example on Render.
2. Copy the database connection string into `server/.env` as `DATABASE_URL`.
3. Run `server/src/db/schema.sql` against the database to create the tables.
4. Optionally run the seed script for demo data.

The system can work from an empty database because teachers, students, courses, and exams can be created through the UI.

---

### Local PostgreSQL with Docker (optional)

Instead of using Render, you can run a local PostgreSQL database in Docker. The
root `docker-compose.yml` runs **only** the database (PostgreSQL 16 Alpine); the
server and client still run with their normal npm scripts. The Docker service is
named `postgres` and the container is named `exam-management-postgres`.

**1. Start the database container**

```bash
docker compose up -d
docker compose ps                 # STATUS should become "healthy"
docker compose logs postgres      # view database logs
```

This creates a database `exam_management` (user `exam_user`, password
`exam_password`) on host port **5433**. On first startup the container
automatically runs `server/src/db/schema.sql` (mounted into
`/docker-entrypoint-initdb.d`), so **the schema/tables are created but no data
is inserted** — data is created through the application UI.

**2. Configure `server/.env` for the local database**

```bash
cp server/.env.example server/.env
```

Then make sure `server/.env` contains the local Docker values:

```env
DATABASE_URL=postgresql://exam_user:exam_password@localhost:5433/exam_management
DB_SSL=false
```

To use **Render** instead, set your real Render URL and `DB_SSL=true` (see
`server/.env.example`, mode B). The two databases are independent and are not
synchronized.

**3. Test the connection**

```bash
cd server
npm run test-db
```

**4. Stop / reset the container**

```bash
docker compose down        # stop, keep the data
docker compose down -v      # ⚠️ reset — deletes the local DB volume and all local data
```

After `docker compose down -v`, the next `docker compose up -d` re-creates the
schema from scratch (empty).

---

### Server Setup

```bash
cd server
npm install
npm run dev
```

The backend runs by default on:

```text
http://localhost:3001
```

Useful database check:

```bash
npm run test-db
```

Optional seed:

```bash
npm run seed
```

---

### Client Setup

```bash
cd client
npm install
npm run dev
```

The Vite development server usually runs on:

```text
http://localhost:5173
```

The backend should be running before testing the frontend, so API calls can succeed.

---

## 12. How to Use the System / Demo Flow

The following flow works from a completely empty database:

1. Register a teacher.
2. Log in as the teacher.
3. Create a course from the Teacher Dashboard.
4. Create an exam for that course.
5. Add questions to the exam.
6. Set the exam status to `Registration Open`.
7. Register a student.
8. Log in as the student.
9. Join the course from "Find & Join Courses".
10. Register for the open exam.
11. Begin the exam.
12. Submit answers.
13. The backend grades the exam on the server side.
14. Log back in as the teacher.
15. Open the submissions page.
16. Review and publish the result.
17. Log back in as the student.
18. Open "My Grades" and view the published grade and feedback.

---

## 13. API Overview

All endpoints are under:

```text
/api
```

| Method     | Endpoint                             | Role              | Purpose                      |
| ---------- | ------------------------------------ | ----------------- | ---------------------------- |
| POST       | `/auth/register`                     | Teacher / Student | Create account               |
| POST       | `/auth/login`                        | Teacher / Student | Login and receive JWT        |
| GET        | `/courses`                           | Both              | List courses                 |
| POST       | `/courses`                           | Teacher           | Create a course              |
| POST       | `/courses/join`                      | Student           | Join a course                |
| GET        | `/exams`                             | Both              | List exams                   |
| GET        | `/exams/:id`                         | Both              | Get exam details             |
| POST       | `/exams`                             | Teacher           | Create exam                  |
| PUT        | `/exams/:id`                         | Teacher           | Update exam                  |
| DELETE     | `/exams/:id`                         | Teacher           | Delete exam                  |
| GET        | `/exams/:examId/registered-students` | Teacher           | View registered students     |
| GET / POST | `/registrations...`                  | Student           | List/register for exams      |
| GET        | `/results?studentId=`                | Student           | Get student results          |
| GET        | `/results?teacherId=`                | Teacher           | Get teacher-related results  |
| GET        | `/results/exam/:examId`              | Teacher           | View submissions for an exam |
| POST       | `/results`                           | Student           | Submit exam                  |
| PATCH      | `/results/:id`                       | Teacher           | Publish / unpublish result   |

Authentication routes are located in:

```text
server/src/routes/auth.routes.js
```

Most other API routes are implemented in:

```text
server/src/index.js
```

---

## 14. Diagrams

Project diagrams are located in:

```text
docs/diagrams/diagrams.md
```

The diagrams file includes:

* System Architecture Diagram.
* Client / Server / Database Data Flow.
* Database ERD.
* JSON Models.
* Main Application Flow.
* OOP UML Diagram.
* Login Sequence Diagram.
* Teacher Exam Creation Sequence Diagram.
* Student Course Join and Exam Registration Sequence Diagram.
* Exam Submission Sequence Diagram.
* Result Publishing Sequence Diagram.
* Backend Responsibility Diagram.
* Client Structure Diagram.
* Workflow Diagram.
* Milestones Diagram.

These diagrams explain how the system is structured and how data moves between the client, server, and database.

---

## 15. Development Milestones and Branch Structure

This section describes the real development progress of the project based on the Git history.

The project was developed gradually during the semester.
It started from a frontend-focused version and later evolved into a full-stack system with a real backend, PostgreSQL database, authentication, exam workflows, grading, dashboards, and documentation.

---

### Milestone 1 — Initial Client and Early UI Flow

The first stage focused on the React client and the main user interface.

At this stage, the project included the main screens and basic navigation flow for teachers and students.

The frontend was developed before the final database-backed version, and some legacy mock data files remained from this early phase.

Related branch / commit evidence:

```text
feature/unittest
ac4edc3 - still in the same page when refreshing and when log out and after log in we directs to login page
```

This stage helped build the basic client behavior before the system became fully connected to a backend and database.

---

### Milestone 2 — PostgreSQL Database Setup

The next major stage was adding the PostgreSQL database setup.

A database structure was created, and the project started moving toward real persistent storage instead of relying only on mock data.

Important files from this stage include:

* `schema.sql`
* `connect.js`
* `test-db.js`
* `seed.js`

Related branch / commit evidence:

```text
feature/database-setup
b3185b7 - add PostgreSQL database setup
d5e59f8 - add teacher registered students view and fix student UI
```

This milestone introduced the database foundation for storing teachers, students, courses, exams, registrations, and results.

---

### Milestone 3 — Docker and Local Development Support

Docker support was added to make local development easier and more organized.

The project includes a `docker-compose.yml` file that can be used as an optional local setup.

Related commits:

```text
e2e058d - Add Docker support
3e9e5a7 - fix(docker): restore docker-compose and align server port to 3001
```

Although Docker exists in the project, the main development flow used in the final version is:

```text
React client locally
+ Express server locally
+ PostgreSQL database on Render
```

---

### Milestone 4 — PostgreSQL Integration with Server Routes

After the database setup was ready, the backend server routes were connected to PostgreSQL.

This changed the project from a mock/in-memory style flow into a real database-backed application.

Related commits:

```text
3bfa61a - fix something in the data base
a7ebf8a - Integrate PostgreSQL database with server routes
```

At this stage, the Express backend started reading and writing real data from PostgreSQL.

---

### Milestone 5 — Database-Backed Authentication

The next milestone was adding real authentication.

The backend authentication API was added, and login/register started working with real database users.

Passwords are hashed using `bcryptjs`, and JWT tokens are generated using `jsonwebtoken`.

Related commits:

```text
335ae45 - Add database-backed authentication API
9b4b443 - Wire client authentication to backend API
347f069 - Log auth API requests before auth routes
```

This milestone connected the React login/register flow to the backend authentication API.

---

### Milestone 6 — JWT Protection, Roles and Ownership Checks

After authentication was added, protected API routes were introduced.

The backend started checking JWT tokens and user roles before allowing sensitive actions.

Teacher and student permissions were separated.

Related commits:

```text
f8a43e2 - Protect write API routes with JWT middleware
5166244 - Add role-based authorization to write routes
756c5b3 - Add ownership checks to write routes
```

This milestone improved security by making sure that:

* Only authenticated users can perform protected actions.
* Teacher actions are limited to teachers.
* Student actions are limited to students.
* Teachers can modify only their own exams and results.

---

### Milestone 7 — Result Submission, Teacher Review and Publishing Workflow

The results workflow was then developed.

Student submitted answers were saved, teachers could review submissions, and results could be published.

Related commits:

```text
5d9a9a5 - Persist submitted exam answers
81bc5b7 - Add teacher submission review
cc47f7b - Add result publishing workflow
```

This milestone completed an important part of the exam lifecycle:

```text
Student submits exam
→ Teacher reviews submission
→ Teacher publishes result
→ Student sees published grade
```

---

### Milestone 8 — Server-Side Grading and Answer Security

The backend was improved so that grades are calculated on the server side.

This is important because the client should not be trusted to calculate the final score.

Correct answers are hidden from students.

Related commits:

```text
1111c01 - Calculate exam results on server
da50cf9 - Hide correct answers from students
```

This milestone improved both correctness and security.

The server became responsible for:

* Fetching the exam questions.
* Comparing submitted answers to correct answers.
* Calculating the score.
* Saving the result.

---

### Milestone 9 — Exam Improvements and Duplicate Submission Prevention

More exam-related improvements were added.

The system started supporting basic question types, and duplicate submissions were blocked.

Related commits:

```text
b040011 - Add basic question type support
07352ea - Prevent duplicate exam submissions
d032772 - Add migration for published results
b8082d9 - Fix exam timer and auto submit
```

This milestone added important exam behavior:

* Multiple-choice / true-false style support.
* Timer behavior.
* Auto-submit when time runs out.
* Server-side duplicate submission prevention using `409 Conflict`.

---

### Milestone 10 — Dashboard Statistics and Exam Filtering

The dashboard and exam management experience were improved.

The system added dashboard statistics, better filtering, and saved question preview.

Related commits:

```text
3b9a963 - Add advanced dashboard statistics
bb4384f - Add project diagrams
ea9b6c3 - fix nums in dashboard
49d8766 - Add interactive teacher dashboard analytics
b72e537 - Add teacher course filtering and saved questions preview
5a9b055 - Enhance student dashboard and exam filtering
```

This milestone improved the user experience for both teachers and students.

Teachers received better dashboard analytics and exam filtering.
Students received a clearer dashboard and better exam filtering.

---

### Milestone 11 — Real Course Creation and Course Enrollment Flow

The course workflow was improved so the app could work from an empty database.

Teachers can create real courses from the UI, and students can browse and join courses.

Related commits:

```text
58f27e6 - Fix student course enrollment state
6137203 - Add teacher course creation with real course data
0a48c6c - change name of browse courses button
1e9d0f0 - Browse Courses to Find & Join Course
07b34be - Improve dashboard navigation and real course teacher names
```

This milestone was important because it removed the need to rely on seed data for normal usage.

The final flow became:

```text
Teacher creates course
→ Student finds and joins course
→ Teacher creates exam for that course
→ Student registers for exam
```

---

### Milestone 12 — UI Polish and Final Documentation

The final stage focused on polish, documentation, and preparing the project for submission.

Related commits:

```text
160c00c - Polish application UI and UX
23f42a3 - add readme file
```

In addition, the final uncommitted documentation work includes:

```text
README.md
docs/diagrams/diagrams.md
```

These files contain the final project explanation, architecture documentation, ERD, UML diagram, sequence diagrams, milestones, workflow, deployment status, and known limitations.

---

## 16. Branch Structure
The project was developed using several branches.

Current active branch:

```text
complete_database
```

Local branches:

```text
complete_database
dev
feature/database-setup
feature/new-exam-features
feature/unittest
master
```

Remote branches:

```text
origin/dev
origin/feature/database-setup
origin/main
```

### Main Branches

| Branch                      | Purpose                                                                              |
| --------------------------- | ------------------------------------------------------------------------------------ |
| `complete_database`         | Current final full-stack version with PostgreSQL integration and final documentation |
| `feature/database-setup`    | Database setup and early PostgreSQL-related work                                     |
| `feature/new-exam-features` | Exam/UI related feature work                                                         |
| `feature/unittest`          | Earlier testing/navigation/session-related work                                      |
| `dev`                       | Development branch                                                                   |
| `master` / `main`           | Stable/main repository branch                                                        |

### Development Workflow

The general workflow during the semester was:

```text
Create or switch to a branch
→ Implement a feature or fix
→ Test it manually
→ Commit the change with a descriptive message
→ Continue to the next feature or milestone
```

The Git history shows that the project evolved step by step from database setup, to backend integration, to authentication, authorization, exam submission, result publishing, dashboard improvements, course enrollment, UI polish, and final documentation.
---

## 17. Workflow, Configuration, Testing, Logs and Deployment

This section explains how the project was developed, configured, tested, and debugged.

---

### Local Development Workflow

During development, the frontend and backend were usually started separately.

Backend:

```bash
cd server
npm install
npm run dev
```

Frontend:

```bash
cd client
npm install
npm run dev
```

Normal local development flow:

```text
Start PostgreSQL database
→ Start Express backend
→ Start React frontend
→ Open the browser
→ Test teacher and student scenarios
```

---

### Configuration

Backend configuration is stored in:

```text
server/.env
```

Important variables:

```env
PORT=3001
DATABASE_URL=your_render_postgresql_url
DB_SSL=true
JWT_SECRET=your_secret_key
```

Frontend API configuration is stored in:

```text
client/src/services/apiConfig.js
```

The `.env` file is not committed because it contains secrets.

---

### Database Workflow

The database is PostgreSQL hosted on Render.

Main database files:

| File                   | Purpose                                       |
| ---------------------- | --------------------------------------------- |
| `schema.sql`           | Creates the tables                            |
| `connect.js`           | Creates the PostgreSQL connection pool        |
| `test-db.js`           | Tests the database connection                 |
| `seed.js`              | Optional demo data                            |
| `migrate-published.js` | Helper/migration related to result publishing |

Database setup flow:

```text
Create PostgreSQL database on Render
→ Copy DATABASE_URL to server/.env
→ Run schema.sql
→ Run test-db.js
→ Optionally run seed.js
```

Seed data is optional because the system supports normal usage from an empty database.

---

### Docker

The project includes a root `docker-compose.yml` that runs **only a local
PostgreSQL database** (service `postgres`, container `exam-management-postgres`,
host port `5433`). The server and client always run locally with their npm
scripts — Docker is used here just as a convenient local database.

```bash
docker compose up -d          # start local PostgreSQL
docker compose ps             # check health
docker compose logs postgres  # view logs
docker compose down           # stop (keep data)
docker compose down -v        # reset (delete local data volume)
```

Docker is optional. The two supported database modes are:

```text
Local PostgreSQL in Docker  (localhost:5433, DB_SSL=false)
        — or —
PostgreSQL database on Render  (DB_SSL=true)
```

See **How to Run → Local PostgreSQL with Docker** for full setup steps.

---

### Testing

The project was mainly tested using manual end-to-end scenarios.

Main tested scenarios:

1. Teacher registration and login.
2. Teacher creates a course.
3. Teacher creates an exam with questions.
4. Teacher opens the exam for registration.
5. Student registration and login.
6. Student joins a course.
7. Student registers for an exam.
8. Student takes and submits the exam.
9. Backend grades the exam.
10. Teacher reviews the submission.
11. Teacher publishes the result.
12. Student views the published grade.
13. Duplicate exam submission is blocked.

Database connection can be tested using:

```bash
cd server
npm run test-db
```

This verifies that the backend can connect to PostgreSQL.

---

### Logs and Debugging

Logs were used in both the frontend and backend during development.

Frontend logs can be viewed in:

```text
Browser Developer Tools Console
```

Backend logs can be viewed in:

```text
Terminal where the Express server is running
```

Useful logs:

* API request URLs.
* Server startup messages.
* Database connection status.
* Request errors.
* Authentication errors.
* Authorization errors.
* Duplicate submission errors such as `409 Conflict`.

These logs helped debug the full flow between the client, server, and database.

---

### Deployment Status

The database is hosted on Render PostgreSQL.

The frontend and backend are not publicly deployed in the final version.

The project runs locally with a remote PostgreSQL database.

| Part                   | Status                      |
| ---------------------- | --------------------------- |
| Frontend               | Runs locally with Vite      |
| Backend                | Runs locally with Express   |
| Database               | Hosted on Render PostgreSQL |
| Docker                 | Optional local setup        |
| Public frontend deploy | Not publicly deployed       |
| Public backend deploy  | Not publicly deployed       |

---

## 18. Notes About Seed Data

* Seed data is optional.
* The normal flow works from an empty database.
* `server/src/db/seed.js` exists only for development/testing.
* It can insert demo teachers, students, courses, and exams.
* For real usage, tables are created with `schema.sql`, and users/courses are created through the UI.

---

## 19. Security Notes

* `.env` is not committed.
* Secrets such as `DATABASE_URL` and `JWT_SECRET` are stored only locally.
* Passwords are hashed with `bcryptjs`.
* Plaintext passwords are not stored.
* JWT protects sensitive requests.
* Protected routes require `Authorization: Bearer <token>`.
* Teacher and student actions are separated by role checks.
* Exams are graded on the server.
* Students do not receive correct answers.
* Teachers can only manage their own exams and results.

---

## 20. Future Improvements

Possible future improvements:

* Add an admin panel.
* Add email notifications.
* Add edit/delete course functionality.
* Add more question types.
* Add automated deployment.
* Add more automated unit/integration tests.
* Split the backend into microservices if the system grows.

---

## 21. Known Notes / Limitations

* Sessions are stored in `sessionStorage`, so closing the browser ends the session.
* The `results` table has no database unique constraint for duplicate submissions.
* Duplicate-submission prevention is enforced at the application level using server `409 Conflict` and client guard.
* Course editing/deletion is not available in the UI yet.
* Some legacy mock files remain from an earlier frontend-only version.
* Teachers and students are stored in separate tables, so the same email may exist once as a teacher and once as a student.
* Frontend and backend are not publicly deployed in this final version.


## Demo Accounts

### Teacher

- Email: `teacher@example.com`
- Password: `password123`

### Student

- Email: `naseem@example.com`
- Password: `password123`