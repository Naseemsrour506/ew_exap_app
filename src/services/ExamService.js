import { exams } from '../data/mockData';

class ExamService {
  static getAllExams() {
    return exams;
  }

  static getExamsByTeacherId(teacherId) {
    return exams.filter((exam) => exam.teacherId === teacherId);
  }

  static getPublishedExams() {
    return exams.filter((exam) => exam.status === 'published');
  }

  static getExamsByCourseIds(courseIds) {
    return exams.filter(
      (exam) =>
        courseIds.includes(exam.courseId) &&
        exam.status === 'published'
    );
  }

  static getExamById(examId) {
    return exams.find((exam) => exam.id === examId);
  }

  static changeExamStatus(examId, newStatus) {
    const exam = exams.find((exam) => exam.id === examId);

    if (!exam) {
      return null;
    }

    exam.status = newStatus;
    return exam;
  }
}

export default ExamService;