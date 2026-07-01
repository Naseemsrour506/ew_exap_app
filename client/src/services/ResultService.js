import { API_ROOT, authHeaders } from './apiConfig';

const API_URL = `${API_ROOT}/results`;

class ResultService {
  static async saveResult(studentId, examId, score, totalQuestions, answers, studentName, examTitle) {
    const result = {
      studentId,
      examId,
      score,
      totalQuestions,
      answers,
      studentName,
      examTitle,
      feedback: score / totalQuestions >= 0.6 ? 'Great job!' : 'Keep practicing!'
    };

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify(result),
      });
      return await response.json();
    } catch (error) {
      console.error("Error saving result:", error);
      throw error;
    }
  }

  static async getResultsByStudentId(studentId) {
    try {
      const response = await fetch(`${API_URL}?studentId=${studentId}`);
      return await response.json();
    } catch (error) {
      console.error("Error fetching student results:", error);
      return [];
    }
  }

  static async getResultsByTeacherId(teacherId) {
    try {
      const response = await fetch(`${API_URL}?teacherId=${teacherId}`);
      return await response.json();
    } catch (error) {
      console.error("Error fetching teacher results:", error);
      return [];
    }
  }
}

export default ResultService;
