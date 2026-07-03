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

      const data = await response.json().catch(() => ({}));

      // A duplicate submission is rejected by the server with 409. Surface the
      // server message so the caller can inform the student instead of treating
      // the rejection as a successful save.
      if (!response.ok) {
        throw new Error(data.message || `Server returned ${response.status}`);
      }

      return data;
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

  // Teacher-only: publish or unpublish a single result.
  // Route is protected, so the JWT must be sent via authHeaders().
  static async publishResult(resultId, published) {
    const response = await fetch(`${API_URL}/${resultId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(),
      },
      body: JSON.stringify({ published }),
    });

    if (!response.ok) {
      throw new Error(`Server returned ${response.status}`);
    }

    return await response.json();
  }

  // Teacher-only: submissions (including answers) for a single exam.
  // Route is protected, so the JWT must be sent via authHeaders().
  static async getResultsByExamId(examId) {
    try {
      const response = await fetch(`${API_URL}/exam/${examId}`, {
        headers: {
          ...authHeaders(),
        },
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`Error fetching submissions for exam ${examId}:`, error);
      throw error;
    }
  }
}

export default ResultService;
