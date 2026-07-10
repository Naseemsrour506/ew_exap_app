# Project Diagrams

This file contains the main architecture diagrams for the **Exam Management System** project.

The diagrams describe the general system architecture, database ERD, JSON models, main user flow, UML-style entity/service structure, and the main sequence diagrams.

---

# 1. System Architecture Diagram

```mermaid
flowchart LR
    User["User Browser"] --> Client["React Client / Vite"]

    subgraph Frontend["Frontend Application"]
        Client
        Pages["React Pages<br/>Login, Dashboards, Exams, Grades"]
        Services["Client Service Layer<br/>AuthService, ExamService, CourseService,<br/>RegistrationService, ResultService"]
        Storage["sessionStorage<br/>currentUser + JWT token"]
    end

    Client --> Pages
    Pages --> Services
    Services --> Storage

    Services -->|"HTTP requests using fetch"| API["Node.js / Express Backend"]

    subgraph Backend["Single Express API Server"]
        Auth["Auth Routes<br/>Register / Login"]
        Exams["Exam API Logic"]
        Courses["Course API Logic"]
        Registrations["Registration API Logic"]
        Results["Result API Logic"]
        Middleware["Auth Middleware<br/>requireAuth / requireRole"]
    end

    API --> Middleware
    API --> Auth
    API --> Exams
    API --> Courses
    API --> Registrations
    API --> Results

    Auth -->|"SQL queries"| DB[("Render PostgreSQL Database")]
    Exams -->|"SQL queries"| DB
    Courses -->|"SQL queries"| DB
    Registrations -->|"SQL queries"| DB
    Results -->|"SQL queries"| DB
```

## Explanation

This diagram shows the general architecture of the system.

The user interacts with the React client in the browser.
The React application contains pages such as login, dashboards, exam management, exam taking, and grades.

The pages do not communicate with the database directly.
Instead, they call functions from the client-side service layer.

The service files use the browser `fetch` API to send HTTP requests to the backend server.

The backend is a Node.js and Express API server.
It handles authentication, courses, exams, registrations, and results.

The backend communicates with the PostgreSQL database using SQL queries.
The database is hosted on Render and stores all persistent data.

JWT authentication is used for protected actions.
After login, the token and current user are stored in `sessionStorage`, and the token is sent to protected backend routes using the `Authorization: Bearer <token>` header.

The diagram shows the logical API modules.
In the current implementation, authentication routes are separated into `auth.routes.js`, while other main API routes are implemented in the main Express server file.

---

# 2. Client / Server / Database Data Flow

```mermaid
flowchart TD
    A["User Action<br/>click / form submit"] --> B["React Page or Component"]
    B --> C["Client Service Function"]
    C --> D["fetch HTTP Request"]
    D --> E["Express API Route"]
    E --> F["Authentication / Validation / Business Logic"]
    F --> G["PostgreSQL Query"]
    G --> H["Database Result"]
    H --> I["JSON Response from Server"]
    I --> J["React State Update"]
    J --> K["UI Update"]
```

## Explanation

This diagram explains how data moves between the different parts of the project.

When the user performs an action in the UI, a React page or component handles it.
The component calls a service function.
The service function sends a `fetch` request to the backend API.

The Express server receives the request, validates it, runs business logic, and communicates with the PostgreSQL database.

The database returns the requested data or confirms that data was saved or updated.
The backend returns a JSON response to the client.

Finally, React updates its state and re-renders the UI.

The client never talks directly to the database.

---

# 3. Database ERD

```mermaid
erDiagram
    TEACHERS ||--o{ COURSES : teaches
    TEACHERS ||--o{ EXAMS : creates

    COURSES ||--o{ EXAMS : contains

    STUDENTS ||--o{ STUDENT_COURSES : joins
    COURSES ||--o{ STUDENT_COURSES : has_students

    STUDENTS ||--o{ REGISTRATIONS : registers
    EXAMS ||--o{ REGISTRATIONS : has_registrations

    STUDENTS ||--o{ RESULTS : submits
    EXAMS ||--o{ RESULTS : has_results

    TEACHERS {
        int id PK
        string name
        string email
        string password
        timestamp created_at
    }

    STUDENTS {
        int id PK
        string name
        string email
        string password
        timestamp created_at
    }

    COURSES {
        int id PK
        string title
        text description
        int teacher_id FK
        timestamp created_at
    }

    STUDENT_COURSES {
        int id PK
        int student_id FK
        int course_id FK
        timestamp joined_at
    }

    EXAMS {
        int id PK
        string title
        int course_id FK
        int teacher_id FK
        date date
        int duration
        string location
        text description
        string status
        int max_students
        jsonb questions
        timestamp created_at
    }

    REGISTRATIONS {
        int id PK
        int student_id FK
        int exam_id FK
        timestamp registered_at
    }

    RESULTS {
        int id PK
        int student_id FK
        int exam_id FK
        decimal score
        int total_questions
        text feedback
        jsonb answers
        boolean published
        timestamp completed_at
    }
```

## Explanation

This diagram represents the real PostgreSQL database structure used by the system.

The database contains seven main tables:

* `teachers`
* `students`
* `courses`
* `student_courses`
* `exams`
* `registrations`
* `results`

Teachers and students are stored in separate tables.
Each teacher has an `id`, `name`, unique `email`, hashed `password`, and `created_at` timestamp.
Each student has the same basic account structure.

A teacher can create many courses.
A course can contain many exams.
A teacher can also create many exams.

The relationship between students and courses is many-to-many.
Therefore, the system uses the `student_courses` table to connect students to courses.
This table also prevents the same student from joining the same course twice using a unique constraint on `(student_id, course_id)`.

Students can register for exams through the `registrations` table.
The `registrations` table prevents duplicate exam registration using a unique constraint on `(student_id, exam_id)`.

When a student submits an exam, the submission is saved in the `results` table.
The result stores the student ID, exam ID, score, total number of questions, feedback, submitted answers, publication status, and completion time.

The `exams` table stores exam questions in a `JSONB` field.
The `results` table stores submitted answers in a `JSONB` field.

This design keeps the main entities organized in relational tables while allowing flexible question and answer structures through JSONB.

---

# 4. JSON Models

The project uses `JSONB` fields in PostgreSQL for flexible exam questions and submitted answers.

---

## 4.1 Exam Questions JSON Model

The `questions` column in the `exams` table stores an array of question objects.

Example:

```json
[
  {
    "id": "q1",
    "type": "multiple_choice",
    "text": "What is React?",
    "options": ["Library", "Database", "Operating System", "Browser"],
    "correctAnswerIndex": 0
  },
  {
    "id": "q2",
    "type": "true_false",
    "text": "PostgreSQL is a relational database.",
    "options": ["True", "False"],
    "correctAnswerIndex": 0
  }
]
```

---

## 4.2 Submitted Answers JSON Model

The `answers` column in the `results` table stores the answers submitted by the student.

Example:

```json
[
  {
    "questionId": "q1",
    "selectedAnswerIndex": 0
  },
  {
    "questionId": "q2",
    "selectedAnswerIndex": 1
  }
]
```

---

## 4.3 Why JSONB is Used

Questions are stored as `JSONB` because different question types can have different structures.

For example, a multiple-choice question contains several options, while a true/false question usually contains only two options.

Using `JSONB` allows the system to keep all questions inside the exam record without creating extra tables for every question and answer.

The backend is responsible for checking the submitted answers against the correct answers stored in the exam questions.

The client does not calculate or decide the final score.

---

# 5. Main Application Flow

```mermaid
flowchart TD
    Start["User opens the system"] --> Login["Login Page"]

    Login --> AuthCheck{"Valid login?"}

    AuthCheck -->|"No"| LoginError["Show login error"]
    LoginError --> Login

    AuthCheck -->|"Yes"| RoleCheck{"User role"}

    RoleCheck -->|"Teacher"| TeacherDashboard["Teacher Dashboard"]
    RoleCheck -->|"Student"| StudentDashboard["Student Dashboard"]

    TeacherDashboard --> CreateCourse["Create Course"]
    CreateCourse --> CreateExam["Create Exam"]
    CreateExam --> AddQuestions["Add / Edit Questions"]
    AddQuestions --> OpenExam["Set Exam Status<br/>Registration Open"]
    OpenExam --> ReviewSubmissions["Review Student Submissions"]
    ReviewSubmissions --> PublishResults["Publish Results"]

    StudentDashboard --> FindCourses["Find & Join Courses"]
    FindCourses --> ViewAvailableExams["View Available Exams"]
    StudentDashboard --> ViewAvailableExams

    ViewAvailableExams --> RegisterExam["Register for Exam"]
    RegisterExam --> TakeExam["Enter Exam"]
    TakeExam --> SubmitAnswers["Submit Answers"]
    SubmitAnswers --> WaitForResults["Wait for Teacher to Publish Results"]
    WaitForResults --> ViewGrades["View Grades and Feedback"]
```

## Explanation

This diagram shows the main user flow of the system.

The user starts at the login page.
After a successful login, the system checks the role of the user.

If the user is a teacher, the system opens the Teacher Dashboard.
The teacher can create a course, create an exam, add questions, open the exam for registration, review student submissions, and publish results.

If the user is a student, the system opens the Student Dashboard.
The student can find and join courses, view available exams, register for an exam, take the exam, submit answers, and view grades after the teacher publishes them.

This diagram gives a high-level view of the full system flow without focusing on the code details.

---

# 6. OOP UML Diagram

```mermaid
classDiagram
    class Teacher {
        +int id
        +string name
        +string email
        +string password
        +timestamp created_at
        +createCourse()
        +createExam()
        +reviewSubmissions()
        +publishResult()
    }

    class Student {
        +int id
        +string name
        +string email
        +string password
        +timestamp created_at
        +joinCourse()
        +registerForExam()
        +takeExam()
        +viewGrades()
    }

    class Course {
        +int id
        +string title
        +string description
        +int teacher_id
        +timestamp created_at
    }

    class StudentCourse {
        +int id
        +int student_id
        +int course_id
        +timestamp joined_at
    }

    class Exam {
        +int id
        +string title
        +int course_id
        +int teacher_id
        +date date
        +int duration
        +string location
        +text description
        +string status
        +int max_students
        +jsonb questions
        +timestamp created_at
        +openRegistration()
        +closeRegistration()
        +updateExam()
    }

    class Registration {
        +int id
        +int student_id
        +int exam_id
        +timestamp registered_at
    }

    class Result {
        +int id
        +int student_id
        +int exam_id
        +decimal score
        +int total_questions
        +text feedback
        +jsonb answers
        +boolean published
        +timestamp completed_at
        +calculateScore()
        +publish()
        +unpublish()
    }

    class AuthService {
        +register()
        +login()
        +logout()
        +getCurrentUser()
        +getToken()
    }

    class CourseService {
        +getCourses()
        +createCourse()
        +joinCourse()
    }

    class ExamService {
        +getExams()
        +getExamById()
        +createExam()
        +updateExam()
        +deleteExam()
    }

    class RegistrationService {
        +getRegistrations()
        +registerForExam()
    }

    class ResultService {
        +submitResult()
        +getStudentResults()
        +getExamResults()
        +publishResult()
    }

    Teacher "1" --> "many" Course : teaches
    Teacher "1" --> "many" Exam : creates

    Course "1" --> "many" Exam : contains

    Student "1" --> "many" StudentCourse : joins
    Course "1" --> "many" StudentCourse : has_students

    Student "1" --> "many" Registration : registers
    Exam "1" --> "many" Registration : has_registrations

    Student "1" --> "many" Result : submits
    Exam "1" --> "many" Result : has_results

    AuthService ..> Teacher : authenticates
    AuthService ..> Student : authenticates
    CourseService ..> Course : manages
    ExamService ..> Exam : manages
    RegistrationService ..> Registration : manages
    ResultService ..> Result : manages
```

## Explanation

This UML-style diagram shows the main entities and client-side service classes in the project.

The entities match the main database tables:

* `Teacher`
* `Student`
* `Course`
* `StudentCourse`
* `Exam`
* `Registration`
* `Result`

The diagram also includes the client-side service layer:

* `AuthService`
* `CourseService`
* `ExamService`
* `RegistrationService`
* `ResultService`

Although the backend is implemented with Express routes and SQL queries rather than classical object-oriented classes, this diagram represents the logical domain model of the system.

It helps explain the relationships between the main entities and the responsibilities of the service layer.

---

# 7. Login and Authentication Sequence Diagram

```mermaid
sequenceDiagram
    participant User
    participant React as React Client
    participant AuthService as Auth Service
    participant API as Express Backend
    participant DB as PostgreSQL Database
    participant Storage as sessionStorage

    User->>React: Enter email, password and role
    React->>AuthService: login(credentials)
    AuthService->>API: POST /api/auth/login

    API->>DB: Find user by email and role
    DB-->>API: Return user record

    API->>API: Compare password with bcrypt
    API->>API: Generate JWT token

    API-->>AuthService: Return token and user
    AuthService->>Storage: Save currentUser and authToken
    AuthService-->>React: Login success

    React-->>User: Redirect to Teacher or Student Dashboard
```

## Explanation

This sequence diagram shows how login works in the system.

The user enters email, password, and role in the React login page.
The React page calls `AuthService.login()`.

The service sends a `POST /api/auth/login` request to the backend.

The backend searches for the user in the correct table according to the role.
It then compares the entered password with the stored hashed password using bcrypt.

If the login is valid, the backend creates a JWT token and returns it with the user object.

The client stores the token and current user in `sessionStorage`.

After that, React redirects the user to the correct dashboard according to the role.

---

# 8. Teacher Creates and Opens Exam - Sequence Diagram

```mermaid
sequenceDiagram
    participant Teacher
    participant React as React Client
    participant ExamService as Exam Service
    participant API as Express Backend
    participant DB as PostgreSQL Database

    Teacher->>React: Fill exam form and click Create Exam
    React->>ExamService: createExam(examData)
    ExamService->>API: POST /api/exams with JWT token

    API->>API: Validate teacher token and role
    API->>DB: Insert new exam with questions JSONB
    DB-->>API: Exam created successfully

    API-->>ExamService: Return created exam
    ExamService-->>React: Return response data
    React-->>Teacher: Show exam in Manage Exams page

    Teacher->>React: Change exam status to Registration Open
    React->>ExamService: updateExamStatus(examId, status)
    ExamService->>API: PUT /api/exams/:id with JWT token

    API->>API: Validate teacher ownership
    API->>DB: Update exam status
    DB-->>API: Status updated

    API-->>ExamService: Success response
    ExamService-->>React: Return success
    React-->>Teacher: Exam becomes available for registration
```

## Explanation

This sequence diagram describes how a teacher creates a new exam and opens it for student registration.

The teacher fills the exam form in the React client.
The page calls the client-side exam service, which sends a `POST /api/exams` request to the Express backend.

The backend validates the teacher JWT token and checks that the user has permission to create exams.

After validation, the backend inserts the exam into the PostgreSQL database, including its questions in `JSONB` format.

Later, the teacher can update the exam status to `Registration Open`.

The backend checks that the teacher owns the exam, updates the exam status in the database, and returns a success response.

After the response returns to React, the UI updates and the exam becomes available for students.

---

# 9. Student Joins Course and Registers for Exam - Sequence Diagram

```mermaid
sequenceDiagram
    participant Student
    participant React as React Client
    participant CourseService as Course Service
    participant RegistrationService as Registration Service
    participant API as Express Backend
    participant DB as PostgreSQL Database

    Student->>React: Open Find & Join Courses
    React->>CourseService: getCourses()
    CourseService->>API: GET /api/courses
    API->>DB: Fetch all courses
    DB-->>API: Return courses
    API-->>CourseService: Courses JSON
    CourseService-->>React: Return courses
    React-->>Student: Display courses

    Student->>React: Click Join Course
    React->>CourseService: joinCourse(courseId)
    CourseService->>API: POST /api/courses/join with JWT token
    API->>API: Validate student token
    API->>DB: Insert into student_courses
    DB-->>API: Course joined successfully
    API-->>CourseService: Success response
    CourseService-->>React: Return success
    React-->>Student: Course appears in enrolled courses

    Student->>React: Click Register for Exam
    React->>RegistrationService: registerForExam(examId)
    RegistrationService->>API: POST /api/registrations with JWT token
    API->>API: Validate student token
    API->>DB: Check existing registration
    DB-->>API: No duplicate registration
    API->>DB: Insert into registrations
    DB-->>API: Registration saved
    API-->>RegistrationService: Success response
    RegistrationService-->>React: Return success
    React-->>Student: Exam is marked as registered
```

## Explanation

This sequence diagram shows how a student joins a course and registers for an exam.

First, the student opens the course discovery page.
React calls the course service, and the backend returns the list of available courses.

When the student joins a course, the client sends a request to the backend.
The backend validates the student token and inserts a row into the `student_courses` table.

After joining a course, the student can register for exams in that course.

When the student registers for an exam, the backend first checks whether the student is already registered.
If not, it saves the registration in the `registrations` table.

The `registrations` table also has a unique constraint to prevent the same student from registering for the same exam more than once.

---

# 10. Exam Submission Sequence Diagram

```mermaid
sequenceDiagram
    participant Student
    participant React as React Client
    participant ResultService as Result Service
    participant API as Express Backend
    participant DB as PostgreSQL Database

    Student->>React: Click Submit Exam
    React->>ResultService: submitResult(examId, answers)
    ResultService->>API: POST /api/results with answers and JWT token

    API->>API: Validate student token
    API->>DB: Check existing result by student_id and exam_id
    DB-->>API: Return existing result if found

    alt Duplicate submission exists
        API-->>ResultService: 409 Conflict
        ResultService-->>React: Submission rejected
        React-->>Student: Show already submitted message
    else First submission
        API->>DB: Fetch exam questions and correct answers
        DB-->>API: Return exam questions JSONB
        API->>API: Calculate score from submitted answers
        API->>DB: Save result, answers, score and feedback
        DB-->>API: Result saved successfully
        API-->>ResultService: Success response
        ResultService-->>React: Return result data
        React-->>Student: Show exam success page
    end
```

## Explanation

This sequence diagram shows the technical process that happens when a student submits an exam.

The student clicks the Submit button in the React client.
The React client calls the result service, which sends a `POST /api/results` request to the Express backend with the student's answers.

The backend validates the student token and checks the database to see if a result already exists for the same student and exam.

If a result already exists, the backend returns `409 Conflict`.
This prevents duplicate submissions.

If this is the first submission, the backend fetches the exam questions from the database.
It compares the student's submitted answers with the correct answers stored in the exam's `questions` JSONB field.

The backend calculates the score, saves the result and answers in the `results` table, and returns a success response.

The client then shows the student that the exam was submitted successfully.

The score is calculated on the server side.
The client score is never trusted.

---

# 11. Teacher Publishes Result and Student Views Grade - Sequence Diagram

```mermaid
sequenceDiagram
    participant Teacher
    participant TeacherReact as Teacher React Client
    participant ResultService as Result Service
    participant API as Express Backend
    participant DB as PostgreSQL Database
    participant StudentReact as Student React Client
    participant Student

    Teacher->>TeacherReact: Open View Submissions page
    TeacherReact->>ResultService: getExamResults(examId)
    ResultService->>API: GET /api/results/exam/:examId with JWT token

    API->>API: Validate teacher token and ownership
    API->>DB: Fetch exam submissions and answers
    DB-->>API: Return submissions
    API-->>ResultService: Return submissions data
    ResultService-->>TeacherReact: Return submissions data
    TeacherReact-->>Teacher: Display student submissions

    Teacher->>TeacherReact: Click Publish Result
    TeacherReact->>ResultService: publishResult(resultId)
    ResultService->>API: PATCH /api/results/:id with published=true

    API->>API: Validate teacher permission
    API->>DB: Update result published status
    DB-->>API: Result updated
    API-->>ResultService: Success response
    ResultService-->>TeacherReact: Return success
    TeacherReact-->>Teacher: Show result as published

    Student->>StudentReact: Open My Grades page
    StudentReact->>ResultService: getStudentResults(studentId)
    ResultService->>API: GET /api/results?studentId=:studentId with JWT token

    API->>API: Validate student token
    API->>DB: Fetch only published results for student
    DB-->>API: Return published grades
    API-->>ResultService: Return grades and feedback
    ResultService-->>StudentReact: Return grades and feedback
    StudentReact-->>Student: Display grade and feedback
```

## Explanation

This sequence diagram shows how exam results become visible to students.

First, the teacher opens the submissions page.
The React client calls the result service, which sends a request to the backend to fetch submissions for a specific exam.

The backend validates that the teacher is allowed to view the exam submissions.
Then it reads the results and answers from PostgreSQL.

When the teacher clicks Publish, the client sends a `PATCH /api/results/:id` request.

The backend updates the `published` field in the `results` table.

Students cannot see unpublished results.
When a student opens the grades page, the backend returns only results that were published by the teacher.

This protects grades from being shown before the teacher approves them.

---

# 12. Backend Route Responsibility Diagram

```mermaid
flowchart TD
    API["Express Server<br/>server/src/index.js"] --> AuthRoutes["Auth Routes<br/>server/src/routes/auth.routes.js"]
    API --> CourseRoutes["Course Endpoints"]
    API --> ExamRoutes["Exam Endpoints"]
    API --> RegistrationRoutes["Registration Endpoints"]
    API --> ResultRoutes["Result Endpoints"]

    AuthRoutes --> AuthLogic["Register / Login<br/>bcrypt + JWT"]
    CourseRoutes --> CourseLogic["List courses<br/>Create course<br/>Join course"]
    ExamRoutes --> ExamLogic["List exams<br/>Create / update / delete exams<br/>Hide correct answers from students"]
    RegistrationRoutes --> RegistrationLogic["Register student to exam<br/>Prevent duplicate registration"]
    ResultRoutes --> ResultLogic["Submit exam<br/>Server-side grading<br/>Publish / unpublish results"]

    AuthLogic --> DB[("PostgreSQL")]
    CourseLogic --> DB
    ExamLogic --> DB
    RegistrationLogic --> DB
    ResultLogic --> DB
```

## Explanation

This diagram shows the responsibilities of the backend API.

The backend is based on a single Express server.

Authentication routes are placed in `server/src/routes/auth.routes.js`.

The other main API endpoints are handled by the Express server and are logically grouped by responsibility:

* courses
* exams
* registrations
* results

The backend performs validation, authentication checks, role checks, ownership checks, SQL queries, server-side grading, and JSON responses.

---

# 13. Client Structure Diagram

```mermaid
flowchart TD
    Main["main.jsx<br/>React entry point"] --> App["App.jsx<br/>Main app state and navigation"]

    App --> Pages["pages/"]
    App --> Services["services/"]
    App --> Styles["styles/"]
    App --> Models["models/"]

    Pages --> Login["LoginPage"]
    Pages --> TeacherDashboard["TeacherDashboard"]
    Pages --> StudentDashboard["StudentDashboard"]
    Pages --> CreateExam["CreateExamPage"]
    Pages --> TeacherExams["TeacherExamsPage"]
    Pages --> TakeExam["TakeExamPage"]
    Pages --> Grades["Grades / Results Pages"]

    Services --> AuthService["AuthService"]
    Services --> ExamService["ExamService"]
    Services --> CourseService["CourseService"]
    Services --> RegistrationService["RegistrationService"]
    Services --> ResultService["ResultService"]
    Services --> ApiConfig["apiConfig.js"]

    AuthService --> Fetch["fetch API"]
    ExamService --> Fetch
    CourseService --> Fetch
    RegistrationService --> Fetch
    ResultService --> Fetch

    Fetch --> Backend["Express Backend API"]
```

## Explanation

This diagram shows the main structure of the React client.

`main.jsx` is the entry point of the React application.
It renders the main `App.jsx` component.

`App.jsx` manages the main user state and decides which page should be displayed.

The `pages` folder contains the main screens of the application.

The `services` folder contains the API communication layer.
Each service file is responsible for sending requests to the backend for a specific domain.

The `apiConfig.js` file stores the backend base URL configuration.

The client uses `fetch` through the service layer instead of writing raw API requests directly inside every page.

---

# 14. Deployment / Development Workflow Diagram

```mermaid
flowchart LR
    Dev["Developer Machine"] --> ClientRun["Run Client<br/>npm run dev"]
    Dev --> ServerRun["Run Server<br/>npm run dev"]
    Dev --> Env["server/.env<br/>PORT, DATABASE_URL,<br/>DB_SSL, JWT_SECRET"]

    ClientRun --> Browser["Browser<br/>Vite local URL"]
    Browser -->|"API calls"| ServerRun

    ServerRun -->|"uses dotenv"| Env
    ServerRun -->|"pg connection pool"| RenderDB[("Render PostgreSQL")]

    Dev --> Schema["schema.sql<br/>Create tables"]
    Dev --> TestDB["test-db.js<br/>Check DB connection"]
    Dev --> Seed["seed.js<br/>Optional demo data"]

    Schema --> RenderDB
    TestDB --> RenderDB
    Seed --> RenderDB

    Dev --> Git["Git Branches / Commits"]
    Git --> GitHub["GitHub Repository"]

    Dev --> Docker["docker-compose.yml<br/>Optional local setup"]
```

## Explanation

This diagram shows the development and deployment workflow.

During development, the client and server run separately.

The client runs with Vite using `npm run dev`.
The server runs with Node.js and Express using `npm run dev`.

The server reads environment variables from `server/.env` using `dotenv`.

The backend connects to PostgreSQL using the `pg` connection pool.
The main database is hosted on Render PostgreSQL.

The `schema.sql` file defines the tables.
The `test-db.js` script checks database connectivity.
The `seed.js` script is optional and inserts demo data for development/testing.

The project is managed with Git branches and commits, and the final code is stored in GitHub.

A `docker-compose.yml` file exists as an optional local setup for running local services together.

---

# 15. Milestones Overview Diagram

```mermaid
timeline
    title Project Development Milestones

    Initial Client Version : React client created
                           : Pages and mock data used for early UI flow

    Express Server Added : Node.js and Express backend created
                         : API endpoints introduced

    Client Server Connection : Client service files connected to backend
                             : fetch requests replaced local mock-only flow

    PostgreSQL Integration : Render PostgreSQL database connected
                           : schema.sql, connect.js, test-db.js, seed.js added

    Authentication Added : Register and login implemented
                         : bcrypt password hashing
                         : JWT tokens added

    Exam Workflow Completed : Teacher creates exams
                            : Student joins course and registers
                            : Student takes exam and submits answers

    Results Workflow Completed : Server-side grading added
                               : Teacher reviews submissions
                               : Teacher publishes results
                               : Student views published grades

    Final Fixes : Duplicate submission prevention
                : Empty database support
                : Documentation and diagrams prepared
```

## Explanation

This diagram summarizes the main development milestones of the project.

The project started as a React client with mock data.

Later, an Express backend was added, and the client was connected to the backend through service files.

The project was then connected to a real PostgreSQL database hosted on Render.

Authentication was added using bcrypt and JWT.

After that, the full exam workflow was implemented, including course joining, exam registration, exam submission, grading, result publishing, and grade viewing.

Finally, duplicate submission prevention, empty database support, documentation, and diagrams were added.

---

# 16. Notes

These diagrams are designed to explain the project from several levels:

1. General system architecture
2. Client-server-database data flow
3. Database structure
4. JSONB models
5. Main user flow
6. UML-style domain model
7. Main sequence diagrams
8. Backend responsibility
9. Client structure
10. Development workflow
11. Milestones

The purpose of these diagrams is to help understand how the system works, how data moves between the parts, and how the main features are implemented.




# הסבר כללי על הכל 
קובץ הדיאגרמות מרכז את כל ההסברים הוויזואליים של הפרויקט.

המטרה שלו היא להראות איך המערכת בנויה מבחינת Client, Server ו־Database, ואיך המידע עובר ביניהם.

המשתמש עובד מול צד הלקוח שנבנה ב־React. כאשר הוא מבצע פעולה, כמו התחברות, יצירת מבחן, הרשמה למבחן או הגשת מבחן, הקומפוננטה ב־React קוראת לקובץ Service. קובץ ה־Service שולח בקשת HTTP אל שרת Express. השרת בודק את הבקשה, מבצע את הלוגיקה הדרושה, ופונה אל בסיס הנתונים PostgreSQL כדי לקרוא או לשמור מידע.

בקובץ יש גם ERD שמציג את טבלאות הדאטהבייס והקשרים ביניהן, כמו teachers, students, courses, exams, registrations ו־results. בנוסף, יש הסבר על שימוש ב־JSONB לשמירת שאלות המבחן והתשובות של הסטודנט.

הקובץ כולל גם UML לוגי של הישויות המרכזיות במערכת, וגם Sequence Diagrams שמראים תרחישים מרכזיים צעד אחר צעד, למשל התחברות, יצירת מבחן על ידי מרצה, הרשמה למבחן, הגשת מבחן, ופרסום תוצאה.

כלומר, הקובץ לא נועד להחליף את הקוד, אלא להסביר בצורה ברורה איך כל חלקי המערכת עובדים ביחד.
