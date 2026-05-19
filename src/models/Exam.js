class Exam {
  constructor(id, title, description, courseId, teacherId, status = 'draft', questions = [], maxStudents = 0, registeredCount = 0) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.courseId = courseId;
    this.teacherId = teacherId;
    this.status = status;
    this.questions = questions;
    this.maxStudents = maxStudents;
    this.registeredCount = registeredCount;
  }

  isFull() {
    return this.maxStudents > 0 && this.registeredCount >= this.maxStudents;
  }

  getQuestionsCount() {
    return this.questions.length;
  }

isScheduled() {
  return this.status === 'scheduled';
}

isRegistrationOpen() {
  return this.status === 'registration_open';
}

isRegistrationClosed() {
  return this.status === 'registration_closed';
}

isCompleted() {
  return this.status === 'completed';
}}

export default Exam;