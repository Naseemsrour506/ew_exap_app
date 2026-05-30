import express from "express";
import cors from "cors";

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory data - matching the new mockData.js structure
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
    questions: [
      {
        id: 1,
        text: "What is React mainly used for?",
        options: ["Database management", "Building user interfaces", "Operating systems", "File compression"],
        correctAnswerIndex: 1
      },
      {
        id: 2,
        text: "What is a component in React?",
        options: ["A reusable UI part", "A database table", "A CSS file only", "A server request"],
        correctAnswerIndex: 0
      }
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
    questions: [
      {
        id: 3,
        text: "What does filter return?",
        options: ["A single item", "A new filtered array", "The first matching item", "Nothing"],
        correctAnswerIndex: 1
      }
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
    questions: [
      {
        id: 4,
        text: "What does useState do?",
        options: ["Stores component state", "Deletes components", "Creates CSS", "Runs Git commands"],
        correctAnswerIndex: 0
      }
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
    questions: [
      {
        id: 5,
        text: "Sample Question?",
        options: ["A", "B", "C", "D"],
        correctAnswerIndex: 0
      }
    ]
  }
];

let results = [
  {
    id: 1,
    studentId: "s1",
    examId: "1",
    examTitle: "React Basics Exam",
    studentName: "Naseem Srour",
    score: 2,
    totalQuestions: 2,
    date: new Date().toISOString(),
    feedback: "Great job!"
  }
];

// API Routes for Exams
app.get("/api/exams", (req, res) => {
  res.json(exams);
});

app.get("/api/exams/:id", (req, res) => {
  const exam = exams.find((e) => String(e.id) === String(req.params.id));
  if (!exam) {
    return res.status(404).json({ message: "Exam not found" });
  }
  res.json(exam);
});

app.post("/api/exams", (req, res) => {
  const newExam = {
    ...req.body,
    id: Date.now().toString(),
  };
  exams.push(newExam);
  res.status(201).json(newExam);
});

app.put("/api/exams/:id", (req, res) => {
  const index = exams.findIndex((e) => String(e.id) === String(req.params.id));
  if (index === -1) {
    return res.status(404).json({ message: "Exam not found" });
  }
  exams[index] = { ...req.body, id: req.params.id };
  res.json(exams[index]);
});

app.delete("/api/exams/:id", (req, res) => {
  const index = exams.findIndex((e) => String(e.id) === String(req.params.id));
  if (index === -1) {
    return res.status(404).json({ message: "Exam not found" });
  }
  exams.splice(index, 1);
  res.json({ message: "Exam deleted successfully" });
});

// API Routes for Results
app.get("/api/results", (req, res) => {
  let filteredResults = results;
  
  if (req.query.studentId) {
    filteredResults = filteredResults.filter(r => String(r.studentId) === String(req.query.studentId));
  }
  
  if (req.query.teacherId) {
    // Find exams created by this teacher
    const teacherExamIds = exams.filter(e => String(e.teacherId) === String(req.query.teacherId)).map(e => String(e.id));
    filteredResults = filteredResults.filter(r => teacherExamIds.includes(String(r.examId)));
  }

  res.json(filteredResults);
});

app.post("/api/results", (req, res) => {
  const newResult = {
    ...req.body,
    id: Date.now(),
    date: new Date().toISOString()
  };
  results.push(newResult);
  res.status(201).json(newResult);
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
