import pool from "./connect.js";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function seed() {
  try {
    console.log("🌱 Starting database seeding...");

    // Hash the shared demo password so seeded users can log in via /api/auth/login.
    const seededPassword = await bcrypt.hash("password123", 10);

    // 1. Run schema.sql
    const schemaPath = path.join(__dirname, "schema.sql");
    const schema = fs.readFileSync(schemaPath, "utf8");
    await pool.query(schema);
    console.log("✅ Schema initialized");

    // 2. Clear existing data
    await pool.query(
      "TRUNCATE results, registrations, exams, student_courses, courses, students, teachers RESTART IDENTITY CASCADE"
    );
    console.log("🧹 Tables cleared");

    // 3. Insert teacher
    const teacherRes = await pool.query(
      "INSERT INTO teachers (name, email, password) VALUES ($1, $2, $3) RETURNING id",
      ["Dr. Smith", "teacher@example.com", seededPassword]
    );

    const teacherId = teacherRes.rows[0].id;
    console.log("👨‍🏫 Teachers seeded");

    // 4. Insert students
    const student1Res = await pool.query(
      "INSERT INTO students (name, email, password) VALUES ($1, $2, $3) RETURNING id",
      ["Naseem Srour", "naseem@example.com", seededPassword]
    );

    const student2Res = await pool.query(
      "INSERT INTO students (name, email, password) VALUES ($1, $2, $3) RETURNING id",
      ["John Doe", "john@example.com", seededPassword]
    );

    const studentId1 = student1Res.rows[0].id;
    const studentId2 = student2Res.rows[0].id;

    console.log("👨‍🎓 Students seeded");

    // 5. Insert courses
    const course1Res = await pool.query(
      "INSERT INTO courses (title, description, teacher_id) VALUES ($1, $2, $3) RETURNING id",
      [
        "React Basics",
        "Introduction to React components, props and state.",
        teacherId,
      ]
    );

    const course2Res = await pool.query(
      "INSERT INTO courses (title, description, teacher_id) VALUES ($1, $2, $3) RETURNING id",
      [
        "JavaScript Advanced",
        "Advanced JavaScript concepts and project structure.",
        teacherId,
      ]
    );

    const courseId1 = course1Res.rows[0].id;
    const courseId2 = course2Res.rows[0].id;

    console.log("📚 Courses seeded");

    // 6. Connect students to courses
    await pool.query(
      `INSERT INTO student_courses (student_id, course_id)
       VALUES ($1, $2), ($3, $4), ($5, $6)`,
      [
        studentId1,
        courseId1,

        studentId2,
        courseId1,

        studentId2,
        courseId2,
      ]
    );

    console.log("👥 Student courses seeded");

    // 7. Insert exams
    const examData = [
      {
        title: "React Basics Exam",
        course_id: courseId1,
        teacher_id: teacherId,
        date: "2026-06-15",
        duration: 90,
        location: "Room 101",
        description: "Basic exam about React components, props and state.",
        status: "registration_open",
        max_students: 30,
        questions: JSON.stringify([
          {
            id: 1,
            text: "What is React mainly used for?",
            options: [
              "Database management",
              "Building user interfaces",
              "Operating systems",
              "File compression",
            ],
            correctAnswerIndex: 1,
          },
          {
            id: 2,
            text: "What is a component in React?",
            options: [
              "A reusable UI part",
              "A database table",
              "A CSS file only",
              "A server request",
            ],
            correctAnswerIndex: 0,
          },
        ]),
      },
      {
        title: "JavaScript Advanced Quiz",
        course_id: courseId2,
        teacher_id: teacherId,
        date: "2026-06-20",
        duration: 60,
        location: "Online",
        description: "Quiz about advanced JavaScript concepts.",
        status: "scheduled",
        max_students: 20,
        questions: JSON.stringify([
          {
            id: 3,
            text: "What does filter return?",
            options: [
              "A single item",
              "A new filtered array",
              "The first matching item",
              "Nothing",
            ],
            correctAnswerIndex: 1,
          },
        ]),
      },
      {
        title: "Closed React Practice",
        course_id: courseId1,
        teacher_id: teacherId,
        date: "2026-05-10",
        duration: 120,
        location: "Room 202",
        description: "Old practice exam that is already completed.",
        status: "completed",
        max_students: 30,
        questions: JSON.stringify([
          {
            id: 4,
            text: "What does useState do?",
            options: [
              "Stores component state",
              "Deletes components",
              "Creates CSS",
              "Runs Git commands",
            ],
            correctAnswerIndex: 0,
          },
        ]),
      },
    ];

    for (const exam of examData) {
      await pool.query(
        `INSERT INTO exams
         (title, course_id, teacher_id, date, duration, location, description, status, max_students, questions)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
          exam.title,
          exam.course_id,
          exam.teacher_id,
          exam.date,
          exam.duration,
          exam.location,
          exam.description,
          exam.status,
          exam.max_students,
          exam.questions,
        ]
      );
    }

    console.log("📝 Exams seeded");

    // 8. Insert one result
    const firstExamRes = await pool.query(
      "SELECT id FROM exams WHERE title = $1",
      ["React Basics Exam"]
    );

    const examId1 = firstExamRes.rows[0].id;
    await pool.query(
  `INSERT INTO registrations (student_id, exam_id)
   VALUES ($1, $2)
   ON CONFLICT (student_id, exam_id) DO NOTHING`,
  [studentId1, examId1]
);

console.log("🧾 Registrations seeded");
    await pool.query(
      `INSERT INTO results
       (student_id, exam_id, score, total_questions, feedback)
       VALUES ($1, $2, $3, $4, $5)`,
      [studentId1, examId1, 2, 2, "Great job!"]
    );

    console.log("🏆 Results seeded");

    console.log("✨ Database seeding completed successfully!");
  } catch (err) {
    console.error("❌ Error seeding database:", err);
  } finally {
    await pool.end();
  }
}

seed();