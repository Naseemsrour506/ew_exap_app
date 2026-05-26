const results = [];

class ResultService {
  static saveResult(studentId, examId, score, totalQuestions, answers) {
    const result = {
      id: results.length + 1,
      studentId,
      examId,
      score,
      totalQuestions,
      answers,
      date: new Date().toISOString(),
      feedback: score / totalQuestions >= 0.6 ? 'Great job!' : 'Keep practicing!'
    };
    results.push(result);
    return result;
  }

  static getResultsByStudentId(studentId) {
    return results.filter(r => r.studentId === studentId);
  }

  static getResultForStudentAndExam(studentId, examId) {
    return results.find(r => r.studentId === studentId && r.examId === examId);
  }
}

export default ResultService;
