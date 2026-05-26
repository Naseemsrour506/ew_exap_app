const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory data with initial sample exams
let exams = [
  {
    id: "1",
    title: "React Basics Exam",
    courseId: 1,
    teacherId: 1,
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
    courseId: 2,
    teacherId: 1,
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
    courseId: 1,
    teacherId: 1,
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
  }
];

// API Routes

// GET /api/exams - returns all exams as JSON.
app.get("/api/exams", (req, res) => {
  res.json(exams);
});

// GET /api/exams/:id - returns one exam by id.
app.get("/api/exams/:id", (req, res) => {
  const exam = exams.find((e) => e.id === req.params.id);
  if (!exam) {
    return res.status(404).json({ message: "Exam not found" });
  }
  res.json(exam);
});

// POST /api/exams - creates a new exam object.
app.post("/api/exams", (req, res) => {
  const newExam = {
    ...req.body,
    id: Date.now().toString(),
  };
  exams.push(newExam);
  res.status(201).json(newExam);
});

// PUT /api/exams/:id - updates an existing exam by id.
app.put("/api/exams/:id", (req, res) => {
  const index = exams.findIndex((e) => e.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Exam not found" });
  }
  
  exams[index] = {
    ...req.body,
    id: req.params.id, // keep the same id
  };
  
  res.json(exams[index]);
});

// DELETE /api/exams/:id - deletes an exam by id.
app.delete("/api/exams/:id", (req, res) => {
  const index = exams.findIndex((e) => e.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Exam not found" });
  }
  
  exams.splice(index, 1);
  res.json({ message: "Exam deleted successfully" });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
