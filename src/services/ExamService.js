import { exams } from '../data/mockData';

class ExamService {
  static getAllExams() {
    return exams;
  }

  static getExamsByTeacherId(teacherId) {
    return exams.filter((exam) => exam.teacherId === teacherId);
  }

  static getRegistrationOpenExams() {
    return exams.filter((exam) => exam.status === 'registration_open');
  }

  static getAvailableExamsForStudent(courseIds) {
    return exams.filter(
      (exam) =>
        courseIds.includes(exam.courseId) &&
        exam.status === 'registration_open'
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

  static formatStatus(status) {
    const statusLabels = {
      scheduled: 'Scheduled',
      registration_open: 'Registration Open',
      registration_closed: 'Registration Closed',
      completed: 'Completed',
    };

    return statusLabels[status] || status;
  }
}

export default ExamService;