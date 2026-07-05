## 1. System Architecture Diagram

```mermaid
flowchart LR
    User[User Browser] --> Client[React Client / Vite]

    subgraph Frontend[Frontend Application]
        Client
        DashboardUI[Dashboard Statistics UI]
    end

    Client -->|HTTP Requests using Fetch API| API[Node.js / Express Backend]

    subgraph Backend[Single Express API Server]
        Auth[Auth Routes]
        Exams[Exam Routes]
        Courses[Course Routes]
        Registrations[Registration Routes]
        Results[Result Routes]
    end

    API --> Auth
    API --> Exams
    API --> Courses
    API --> Registrations
    API --> Results

    Auth -->|SQL Queries| DB[(Render PostgreSQL Database)]
    Exams -->|SQL Queries| DB
    Courses -->|SQL Queries| DB
    Registrations -->|SQL Queries| DB
    Results -->|SQL Queries| DB

    DashboardUI -->|Uses data from APIs| Client
```

### הסבר

דיאגרמה זו מציגה את המבנה הכללי של המערכת.

המשתמש עובד מול צד הלקוח שנבנה ב־React.  
כאשר המשתמש מבצע פעולה, ה־React Client שולח בקשות HTTP אל שרת ה־Backend.

השרת נבנה באמצעות Node.js ו־Express, והוא שרת API אחד שמכיל כמה Routes פנימיים:
אימות משתמשים, מבחנים, קורסים, הרשמות ותוצאות.

ה־Backend מבצע שאילתות SQL מול בסיס הנתונים PostgreSQL.  
המידע נשמר בצורה קבועה ב־Render PostgreSQL, ולכן הנתונים לא נמחקים כאשר האתר מתרענן או השרת מופעל מחדש.

בנוסף, צד הלקוח מציג Dashboard Statistics עבור מרצים וסטודנטים.  
הסטטיסטיקות מחושבות מתוך הנתונים שמתקבלים מה־APIs הקיימים, כמו מבחנים, הרשמות ותוצאות.







---

## 2. Database ERD

```mermaid
erDiagram
    TEACHERS ||--o{ COURSES : teaches
    TEACHERS ||--o{ EXAMS : creates

    COURSES ||--o{ EXAMS : contains

    STUDENTS ||--o{ STUDENT_COURSES : enrolls
    COURSES ||--o{ STUDENT_COURSES : has_students

    STUDENTS ||--o{ REGISTRATIONS : registers
    EXAMS ||--o{ REGISTRATIONS : has_registrations

    STUDENTS ||--o{ RESULTS : submits
    EXAMS ||--o{ RESULTS : has_results

    TEACHERS {
        int id PK
        string full_name
        string email
        string password_hash
    }

    STUDENTS {
        int id PK
        string full_name
        string email
        string password_hash
    }

    COURSES {
        int id PK
        string title
        string description
        int teacher_id FK
    }

    STUDENT_COURSES {
        int id PK
        int student_id FK
        int course_id FK
    }

    EXAMS {
        int id PK
        string title
        int course_id FK
        int teacher_id FK
        string status
        int duration
        string location
        int max_students
        jsonb questions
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
        int score
        int total_questions
        jsonb answers
        string feedback
        boolean published
        timestamp created_at
    }
```

### הסבר

דיאגרמה זו מציגה את מבנה בסיס הנתונים של המערכת.

במערכת יש טבלאות עבור מרצים, סטודנטים, קורסים, מבחנים, הרשמות ותוצאות.

מרצה יכול ללמד קורסים וליצור מבחנים.  
קורס יכול להכיל כמה מבחנים.  
סטודנט יכול להירשם לקורסים דרך טבלת `student_courses`.  
סטודנט יכול להירשם למבחנים דרך טבלת `registrations`.  
כאשר סטודנט מגיש מבחן, נשמרת תוצאה בטבלת `results`.

טבלת `exams` שומרת את פרטי המבחן, כולל שאלות בפורמט `JSONB`.  
טבלת `results` שומרת את הציון, התשובות, הפידבק, והאם התוצאה פורסמה לסטודנט.

המבנה הזה מאפשר לשמור את כל המידע בצורה קבועה ומסודרת ב־PostgreSQL.



---

## 3. Main Application Flow

```mermaid
flowchart TD
    Start[User opens the system] --> Login[Login Page]

    Login --> AuthCheck{Valid login?}

    AuthCheck -->|No| LoginError[Show login error]
    LoginError --> Login

    AuthCheck -->|Yes| RoleCheck{User role}

    RoleCheck -->|Teacher| TeacherDashboard[Teacher Dashboard]
    RoleCheck -->|Student| StudentDashboard[Student Dashboard]

    TeacherDashboard --> CreateExam[Create Exam]
    CreateExam --> AddQuestions[Add / Edit Questions]
    AddQuestions --> PublishExam[Publish or Open Exam]
    PublishExam --> ReviewSubmissions[Review Student Submissions]
    ReviewSubmissions --> PublishResults[Publish Results]

    StudentDashboard --> ViewCourses[View Enrolled Courses]
    StudentDashboard --> ViewAvailableExams[View Available Exams]

    ViewAvailableExams --> RegisterExam[Register for Exam]
    RegisterExam --> TakeExam[Enter Exam]
    TakeExam --> SubmitAnswers[Submit Answers]
    SubmitAnswers --> WaitForResults[Wait for Teacher to Publish Results]
    WaitForResults --> ViewGrades[View Grades and Feedback]
```

### הסבר

דיאגרמה זו מציגה את הזרימה המרכזית של המערכת מצד המשתמש.

המשתמש מתחיל במסך ההתחברות.  
לאחר התחברות מוצלחת, המערכת בודקת את סוג המשתמש.

אם המשתמש הוא מרצה, הוא מועבר ל־Teacher Dashboard.  
שם הוא יכול ליצור מבחן, להוסיף שאלות, לפרסם את המבחן, לבדוק הגשות של סטודנטים ולפרסם תוצאות.

אם המשתמש הוא סטודנט, הוא מועבר ל־Student Dashboard.  
שם הוא יכול לראות קורסים, לראות מבחנים זמינים, להירשם למבחן, להיכנס למבחן, להגיש תשובות ולראות ציונים ופידבק לאחר שהמרצה מפרסם את התוצאה.

הדיאגרמה עוזרת להבין את התהליך המלא של המערכת בלי להיכנס עדיין לפרטי הקוד.




---

## 4. Exam Submission Sequence Diagram

```mermaid
sequenceDiagram
    participant Student
    participant React as React Client
    participant API as Express Backend
    participant DB as PostgreSQL Database

    Student->>React: Click Submit Exam
    React->>API: POST /api/results with answers

    API->>DB: Check existing result by student_id and exam_id
    DB-->>API: Return existing result if found

    alt Duplicate submission exists
        API-->>React: 409 Conflict
        React-->>Student: Show already submitted message
    else First submission
        API->>API: Calculate score from submitted answers
        API->>DB: Save result, answers, score and feedback
        DB-->>API: Result saved successfully
        API-->>React: Success response
        React-->>Student: Show exam success page
    end
```

### הסבר

דיאגרמה זו מציגה את התהליך הטכני שקורה כאשר סטודנט מגיש מבחן.

הסטודנט לוחץ על כפתור Submit בצד הלקוח.  
ה־React Client שולח בקשת `POST /api/results` אל שרת ה־Express Backend עם התשובות של הסטודנט.

השרת בודק קודם בבסיס הנתונים אם כבר קיימת תוצאה לאותו סטודנט ולאותו מבחן.  
אם כבר קיימת הגשה, השרת מחזיר תגובת `409 Conflict`, וכך המערכת מונעת הגשה כפולה.

אם זו ההגשה הראשונה, השרת מחשב את הציון לפי התשובות, שומר את התוצאה ואת התשובות בטבלת `results`, ומחזיר תשובת הצלחה ל־React.

לאחר מכן הסטודנט מועבר למסך הצלחה.