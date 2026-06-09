import express from "express";
import cors from "cors";
import pool from "./db/connect.js";

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// --- 1. PING ROUTE (Immediately after middleware) ---
app.get("/api/ping", (req, res) => {
  res.json({
    success: true,
    message: "Backend is running"
  });
});

// Global logger to debug 404s
app.use((req, res, next) => {
  console.log(`Incoming request: ${req.method} ${req.url}`);
  next();
});

// --- IN-MEMORY DATA ---
let exams = [
  {
    id: "1",
    title: "React Basics Exam",
    courseId: "react-basics",
    teacherId: "t1",
    date: "2026-06-15",
    duration: "90",
    location: "Room 101",
    description: "Basic exam about React components, props and state.",
    status: "registration_open",
    registeredCount: 12,
    maxStudents: 30,
    questions: [
      { id: 1, text: "What is React mainly used for?", options: ["Database management", "Building user interfaces", "Operating systems", "File compression"], correctAnswerIndex: 1 },
      { id: 2, text: "What is a component in React?", options: ["A reusable UI part", "A database table", "A CSS file only", "A server request"], correctAnswerIndex: 0 }
    ]
  },
  {
    id: "2",
    title: "JavaScript Advanced Quiz",
    courseId: "javascript-advanced",
    teacherId: "t1",
    date: "2026-06-20",
    duration: "60",
    location: "Online",
    description: "Quiz about advanced JavaScript concepts.",
    status: "scheduled",
    registeredCount: 0,
    maxStudents: 20,
    questions: [
      { id: 3, text: "What does filter return?", options: ["A single item", "A new filtered array", "The first matching item", "Nothing"], correctAnswerIndex: 1 }
    ]
  },
  {
    id: "3",
    title: "Closed React Practice",
    courseId: "react-basics",
    teacherId: "t1",
    date: "2026-05-10",
    duration: "120",
    location: "Room 202",
    description: "Old practice exam that is already completed.",
    status: "completed",
    registeredCount: 30,
    maxStudents: 30,
    questions: [
      { id: 4, text: "What does useState do?", options: ["Stores component state", "Deletes components", "Creates CSS", "Runs Git commands"], correctAnswerIndex: 0 }
    ]
  },
  {
    id: "4",
    title: "Draft Exam",
    courseId: "react-basics",
    teacherId: "t1",
    date: "2026-07-01",
    duration: "45",
    location: "Online",
    description: "A draft exam not yet visible to students.",
    status: "draft",
    registeredCount: 0,
    maxStudents: 30,
    questions: [
      { id: 5, text: "Sample Question?", options: ["A", "B", "C", "D"], correctAnswerIndex: 0 }
    ]
  }
];

let results = [
  { id: 1, studentId: "s1", examId: "1", examTitle: "React Basics Exam", studentName: "Naseem Srour", score: 2, totalQuestions: 2, date: new Date().toISOString(), feedback: "Great job!" }
];

let registrations = [];

let courses = [
  { id: "react-basics", title: "React Basics", description: "Introduction to React components, props and state.", teacherId: "t1", studentIds: ["s1", "s2"] },
  { id: "javascript-advanced", title: "JavaScript Advanced", description: "Advanced JavaScript concepts and project structure.", teacherId: "t1", studentIds: ["s2", "s3"] }
];

// --- 2. REGISTRATION ROUTES ---

app.get("/api/registrations/student/:studentId", (req, res) => {
  console.log("GET registrations for student:", req.params.studentId);
  const filtered = registrations.filter(r => String(r.studentId) === String(req.params.studentId));
  res.json(filtered);
});

app.post("/api/registrations", (req, res) => {
  console.log("POST /api/registrations body:", req.body);
  const { studentId, examId } = req.body;
  
  if (!studentId || !examId) {
    return res.status(400).json({ success: false, message: "studentId and examId are required" });
  }

  const examIndex = exams.findIndex(e => String(e.id) === String(examId));
  if (examIndex === -1) {
    return res.status(404).json({ success: false, message: "Exam not found" });
  }

  const exam = exams[examIndex];
  if (exam.status !== 'registration_open') {
    return res.status(400).json({ success: false, message: "Registration is not open for this exam" });
  }
  if (exam.maxStudents > 0 && exam.registeredCount >= exam.maxStudents) {
    return res.status(400).json({ success: false, message: "Exam is full" });
  }

  const alreadyRegistered = registrations.find(r => 
    String(r.studentId) === String(studentId) && String(r.examId) === String(examId)
  );
  if (alreadyRegistered) {
    return res.status(400).json({ success: false, message: "Already registered" });
  }

  const newReg = {
    id: "reg-" + Date.now(),
    studentId,
    examId,
    registeredAt: new Date().toISOString()
  };

  registrations.push(newReg);
  exams[examIndex].registeredCount = (exams[examIndex].registeredCount || 0) + 1;

  res.status(201).json({
    success: true,
    registration: newReg,
    exam: exams[examIndex]
  });
});

// --- 3. OTHER ROUTES ---

app.get("/api/exams", (req, res) => res.json(exams));
app.get("/api/exams/:examId/registered-students", async (req, res) => {
  const examId = parseInt(req.params.examId, 10);

  if (Number.isNaN(examId)) {
    return res.status(400).json({ message: "Invalid examId" });
  }

  try {
    const query = `
      SELECT s.id AS student_id,
             s.name,
             s.email
      FROM registrations r
      JOIN students s ON s.id = r.student_id
      WHERE r.exam_id = $1
      ORDER BY s.name
    `;

    const { rows } = await pool.query(query, [examId]);

    const response = rows.map((row) => ({
      studentId: row.student_id,
      name: row.name,
      email: row.email,
      registrationDate: null,
    }));

    res.json(response);
  } catch (error) {
    console.error("Error loading registered students:", error);
    res.status(500).json({ message: "Failed to load registered students" });
  }
});

app.get("/api/exams/:id", (req, res) => {
  const exam = exams.find((e) => String(e.id) === String(req.params.id));
  if (!exam) return res.status(404).json({ message: "Exam not found" });
  res.json(exam);
});

app.get("/api/courses", (req, res) => res.json(courses));
app.post("/api/courses/join", (req, res) => {
  const { studentId, courseId } = req.body;
  const courseIndex = courses.findIndex(c => String(c.id) === String(courseId));
  if (courseIndex === -1) return res.status(404).json({ message: "Course not found" });
  if (!courses[courseIndex].studentIds.includes(studentId)) {
    courses[courseIndex].studentIds.push(studentId);
  }
  res.json({ success: true, course: courses[courseIndex] });
});

app.post("/api/exams", (req, res) => {
  const newExam = { ...req.body, id: Date.now().toString() };
  exams.push(newExam);
  res.status(201).json(newExam);
});

app.put("/api/exams/:id", (req, res) => {
  const index = exams.findIndex((e) => String(e.id) === String(req.params.id));
  if (index === -1) return res.status(404).json({ message: "Exam not found" });
  exams[index] = { ...req.body, id: req.params.id };
  res.json(exams[index]);
});

app.delete("/api/exams/:id", (req, res) => {
  const index = exams.findIndex((e) => String(e.id) === String(req.params.id));
  if (index === -1) return res.status(404).json({ message: "Exam not found" });
  exams.splice(index, 1);
  res.json({ message: "Exam deleted" });
});

app.get("/api/results", (req, res) => {
  let filteredResults = results;
  if (req.query.studentId) filteredResults = filteredResults.filter(r => String(r.studentId) === String(req.query.studentId));
  if (req.query.teacherId) {
    const teacherExamIds = exams.filter(e => String(e.teacherId) === String(req.query.teacherId)).map(e => String(e.id));
    filteredResults = filteredResults.filter(r => teacherExamIds.includes(String(r.examId)));
  }
  res.json(filteredResults);
});

app.post("/api/results", (req, res) => {
  const newResult = { ...req.body, id: Date.now(), date: new Date().toISOString() };
  results.push(newResult);
  res.status(201).json(newResult);
});

// --- 4. 404 CATCH-ALL (Last route) ---
app.use((req, res) => {
  console.log(`!!! 404 ERROR !!! No route found for: ${req.method} ${req.url}`);
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.url} not found.`
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
