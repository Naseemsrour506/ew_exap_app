import Exam from '../models/Exam';
import { API_ROOT, authHeaders } from './apiConfig';

const API_URL = `${API_ROOT}/exams`;

class ExamService {
  static mapToExam(e) {
    if (!e) return null;
    const exam = new Exam(
      String(e.id),
      e.title,
      e.description,
      e.courseId ? String(e.courseId) : null,
      e.teacherId ? String(e.teacherId) : null,
      e.status,
      e.questions || [],
      e.maxStudents || 0,
      e.registeredCount || 0
    );
    // The Exam constructor doesn't cover scheduling fields, so attach them here.
    // Without this, exam.duration is undefined and the exam timer starts at 00:00.
    exam.duration = e.duration || 0;
    exam.date = e.date || null;
    exam.location = e.location || null;
    return exam;
  }

  static async getAllExams() {
    try {
      const response = await fetch(API_URL, {
        headers: {
          ...authHeaders(),
        },
      });
      const data = await response.json();
      return data.map(e => this.mapToExam(e));
    } catch (error) {
      console.error("Error fetching exams:", error);
      throw error;
    }
  }

  static async getExamsByTeacherId(teacherId) {
    const exams = await this.getAllExams();
    return exams.filter((exam) => String(exam.teacherId) === String(teacherId));
  }

  static async getRegistrationOpenExams() {
    const exams = await this.getAllExams();
    return exams.filter((exam) => exam.status === "registration_open");
  }

  static async getAvailableExamsForStudent(courseIds) {
    const exams = await this.getAllExams();
    return exams.filter(
      (exam) =>
        courseIds.some(id => String(id) === String(exam.courseId)) &&
        (exam.status === "registration_open" || exam.status === "scheduled")
    );
  }

  static async getExamById(examId) {
    try {
      const response = await fetch(`${API_URL}/${examId}`, {
        headers: {
          ...authHeaders(),
        },
      });
      if (!response.ok) {
        return null;
      }
      const data = await response.json();
      return this.mapToExam(data);
    } catch (error) {
      console.error(`Error fetching exam ${examId}:`, error);
      return null;
    }
  }

  static async createExam(examData) {
    const newExamData = {
      ...examData,
      questions: examData.questions || [],
      status: examData.status || "draft",
      registeredCount: examData.registeredCount || 0,
    };

    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders(),
      },
      body: JSON.stringify(newExamData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Server error: ${response.status}`);
    }

    const data = await response.json();
    return this.mapToExam(data);
  }

  static async updateExam(examId, examData) {
    const response = await fetch(`${API_URL}/${examId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders(),
      },
      body: JSON.stringify(examData),
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    return this.mapToExam(data);
  }

  static async deleteExam(examId) {
    const response = await fetch(`${API_URL}/${examId}`, {
      method: "DELETE",
      headers: {
        ...authHeaders(),
      },
    });

    return response.ok;
  }

  static async getRegisteredStudentsByExamId(examId) {
    try {
      const response = await fetch(`${API_URL}/${examId}/registered-students`);
      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error(`Error loading registered students for exam ${examId}:`, error);
      throw error;
    }
  }

  static async changeExamStatus(examId, newStatus) {
    const exam = await this.getExamById(examId);

    if (!exam) {
      return null;
    }

    exam.status = newStatus;
    return this.updateExam(examId, exam);
  }

  static formatStatus(status) {
    const statusLabels = {
      draft: "Draft",
      scheduled: "Scheduled",
      registration_open: "Registration Open",
      registration_closed: "Registration Closed",
      completed: "Completed",
    };

    return statusLabels[status] || status;
  }
}

export default ExamService;
