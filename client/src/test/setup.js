import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

afterEach(() => {
  cleanup();
});

// Mock data matching server/server.js
const mockExams = [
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
    questions: []
  }
];

const mockResults = [
  {
    id: 1,
    studentId: 2,
    examId: "1",
    examTitle: "React Basics Exam",
    studentName: "Naseem Srour",
    score: 2,
    totalQuestions: 2,
    date: new Date().toISOString(),
    feedback: "Great job!"
  }
];

// Global fetch mock
global.fetch = vi.fn((url, options) => {
  const urlString = url.toString();
  
  // Handle /api/exams
  if (urlString.includes('/api/exams')) {
    if (options?.method === 'POST') {
      const body = JSON.parse(options.body);
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ ...body, id: Date.now().toString() }),
      });
    }
    
    if (options?.method === 'PUT') {
        const body = JSON.parse(options.body);
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(body),
        });
    }

    if (options?.method === 'DELETE') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ message: "Exam deleted successfully" }),
        });
    }

    const idMatch = urlString.match(/\/api\/exams\/([^?]+)/);
    if (idMatch) {
      const id = idMatch[1];
      const exam = mockExams.find(e => e.id === id);
      if (exam) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(exam),
        });
      }
      return Promise.resolve({
        ok: false,
        status: 404,
        json: () => Promise.resolve({ message: "Exam not found" }),
      });
    }

    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve(mockExams),
    });
  }

  // Handle /api/results
  if (urlString.includes('/api/results')) {
    if (options?.method === 'POST') {
      const body = JSON.parse(options.body);
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ ...body, id: Date.now(), date: new Date().toISOString() }),
      });
    }

    let filteredResults = [...mockResults];
    const urlObj = new URL(urlString, 'http://localhost');
    const studentId = urlObj.searchParams.get('studentId');
    const teacherId = urlObj.searchParams.get('teacherId');

    if (studentId) {
      filteredResults = filteredResults.filter(r => String(r.studentId) === String(studentId));
    }
    if (teacherId) {
      const teacherExamIds = mockExams.filter(e => String(e.teacherId) === String(teacherId)).map(e => e.id);
      filteredResults = filteredResults.filter(r => teacherExamIds.includes(r.examId));
    }

    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve(filteredResults),
    });
  }

  return Promise.reject(new Error(`Unhandled fetch request: ${urlString}`));
});
